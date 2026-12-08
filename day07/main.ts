import * as fs from 'fs';
import assert from 'node:assert';

function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    return content.trim();
}

const example: string = readFile(import.meta.dirname + '/example.txt');

// ---- FUN TYPING ----

const InstructionKind = {
    At: 0,
    From: 1,
    Between: 2,
} as const;
type InstructionKind = (typeof InstructionKind)[keyof typeof InstructionKind];
const InstructionKinds = [InstructionKind.At, InstructionKind.From, InstructionKind.Between];

type Instruction =
    | { type: typeof InstructionKind.At, name: string, x: number, y: number }
    | { type: typeof InstructionKind.From, name: string, from_name: string, dx: number, dy: number, inv: boolean, doubled: boolean }
    | { type: typeof InstructionKind.Between, name: string, name1: string, name2: string }

type InstructionOf<K extends InstructionKind> = Extract<Instruction, { type: K }>;
type AtInstruction = InstructionOf<typeof InstructionKind.At>;
type FromInstruction = InstructionOf<typeof InstructionKind.From>;
type BetweenInstruction = InstructionOf<typeof InstructionKind.Between>;

// ---- PARSE INSTRUCTIONS ----

const instruction_regex = {
    [InstructionKind.At]: /^(\w+) is at (\d+),(\d+)$/,
    [InstructionKind.From]: /^(\w+) is ((?:\-|\+)\d+),((?:\-|\+)\d+) from (\w+)$/,
    [InstructionKind.Between]: /^(\w+) is between (\w+) and (\w+)$/,
};

function parseLine(line: string): Instruction {
    for (const kind of InstructionKinds) {
        const match = instruction_regex[kind].exec(line);
        if (!match) continue;

        switch (kind) {
            case InstructionKind.At:
                return { type: InstructionKind.At, name: match[1], x: Number(match[2]), y: Number(match[3]) };
            case InstructionKind.From:
                return { type: InstructionKind.From, name: match[1], from_name: match[4], dx: Number(match[2]), dy: Number(match[3]), inv: false, doubled: false };
            case InstructionKind.Between:
                return { type: InstructionKind.Between, name: match[1], name1: match[2], name2: match[3] };
            default:
                throw new Error(`Unexpected kind ${kind}`);
        }
    }
    throw new Error(`Unable to parse instruction`);
}

function parseInstructions(str: string): Instruction[] {
    return str.trim().split("\n").map((line) => parseLine(line.trim()));
}

// Every instruction is parsed correctly
const INSTRUCTIONS = parseInstructions(example);
assert.ok(INSTRUCTIONS.every((instruction) => instruction !== undefined))

// ---- SOLVE ----

type Point = { x: number, y: number };

function invert(P: Point): Point {
    return { x: -P.x, y: -P.y };
}

function double(P: Point): Point {
    return { x: 2 * P.x, y: 2 * P.y };
}

function divide(P: Point): Point {
    return { x: P.x / 2, y: P.y / 2 };
}

function add(A: Point, B: Point): Point {
    return { x: A.x + B.x, y: A.y + B.y };
}

function substract(A: Point, B: Point): Point {
    return { x: A.x - B.x, y: A.y - B.y };
}


function solve(instructions: Instruction[]) {
    const known = new Map<string, { x: number, y: number }>();

    // Fill all known with atInstructions
    instructions.filter((i): i is AtInstruction => i.type === InstructionKind.At).forEach((i) => {
        known.set(i.name, { x: i.x, y: i.y });
    });

    // Normalize and regroup other instruction type for fast search
    const fromInstructions = new Set(instructions.filter((i): i is FromInstruction => i.type === InstructionKind.From));
    const betweenInstructions = new Set(instructions.filter((i): i is BetweenInstruction => i.type === InstructionKind.Between));

    // While finding new things
    let sizes = [0, 0, 0];

    while (sizes.some((s, i) => s !== [known.size, fromInstructions.size, betweenInstructions.size][i])) {
        sizes = [known.size, fromInstructions.size, betweenInstructions.size];

        // X is at D from Y
        for (let from of fromInstructions) {
            const X = from.name;
            const Y = from.from_name;
            let cX = known.get(X);
            let cY = known.get(Y);

            const D: Point = { x: from.dx, y: from.dy };

            // X = Y + D
            if (cY) {
                cX = add(cY, D);
                if (from.inv) {
                    cX = invert(cX);
                }
                if (from.doubled) {
                    cX = divide(cX);
                }
                known.set(X, cX);
            }
            // Y = X - D
            if (cX) {
                let t = cX;
                if (from.doubled) {
                    t = double(t);
                }
                if (from.inv) {
                    t = invert(t);
                }
                cY = add(t, invert(D));
                known.set(Y, cY);
            }

            if (cX && cY) {
                fromInstructions.delete(from);
                continue;
            }
        }

        // X is between A and B
        for (let between of betweenInstructions) {
            let X = between.name;
            let A = between.name1;
            let B = between.name2;
            let cX = known.get(X);
            let cA = known.get(A);
            let cB = known.get(B);

            if (!cX && !cA && !cB) {
                continue;
            }

            if (!cX && cA && cB) {
                cX = divide(add(cA, cB));
                known.set(X, cX);
            } else if (cX && !cA && cB) {
                cA = substract(double(cX), cB);
                known.set(A, cA);
            } else if (cX && cA && !cB) {
                cB = substract(double(cX), cA);
                known.set(B, cB);
            }

            // Convert between to from if one value is known
            if (cX) {
                const D = invert(double(cX));
                fromInstructions.add({
                    type: InstructionKind.From, name: A, from_name: B, dx: D.x, dy: D.y, inv: true, doubled: false
                })
            } else if (cA) {
                fromInstructions.add({
                    type: InstructionKind.From, name: X, from_name: B, dx: cA.x, dy: cA.y, inv: false, doubled: true
                })
            } else if (cB) {
                fromInstructions.add({
                    type: InstructionKind.From, name: X, from_name: A, dx: cB.x, dy: cB.y, inv: false, doubled: true
                })
            }

            if (cX || cA || cB) {
                betweenInstructions.delete(between);
                continue;
            }
        }
    }
    return known;
}

const found = solve(INSTRUCTIONS);

const s = found.get("SHOVEL");
console.log(`PART 1: ${s?.x},${s?.y}`);

const x = found.get("X");
console.log(`PART 2: ${x?.x},${x?.y}`);
