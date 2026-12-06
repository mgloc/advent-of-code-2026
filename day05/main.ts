import * as fs from 'fs';
import assert from 'node:assert';

function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    return content.trim();
}

const ButtonKind = {
    Append: 0,
    Multiply: 1,
    Divide: 2,
    ReplaceAll: 3,
    Octal: 4,
    Backspace: 5,
} as const;
type ButtonKind = (typeof ButtonKind)[keyof typeof ButtonKind];

type Button =
    | { type: typeof ButtonKind.Append, digit: number }
    | { type: typeof ButtonKind.Multiply, digit: number }
    | { type: typeof ButtonKind.Divide, digit: number }
    | { type: typeof ButtonKind.ReplaceAll, from: number, to: number }
    | { type: typeof ButtonKind.Octal }
    | { type: typeof ButtonKind.Backspace };

// [A]: When pressed, appends A to the displayed value. (If the displayed value was 0, it is replaced with A instead.) So, if the screen currently shows 0, pushing [3] once would change the value to 3, and pushing it a second time would change the value to 33.
// [*A]: When pressed, multiplies the displayed value by A. If the screen currently shows 0, pushing [*11] once would leave the value as 0; if the screen currently shows 123, pushing [*11] would change the value to 1353.
// [/A]: When pressed, divides the displayed value by A, rounded down. If the screen currently shows 118, pushing [/7] would change the value to 16; pushing [/7] again would change the value to 2.
// [A->B]: When pressed, replaces all instances of A in the displayed value with B. If the screen currently shows 101, pushing [1->8] would change the value to 808. If the screen currently shows 0, pushing [0->8] would change the value to 8.
// [oct]: When pressed, replaces the displayed value with the digits of its octal representation. If the screen currently shows 123, pushing [oct] would change the value to 173; pushing [oct] a second time would change the value to 255.
// [bksp]: When pressed, removes the rightmost digit of the displayed value. (If the displayed value only had one digit, the value becomes 0 instead.) If the screen currently shows 26, pushing [bksp] would change the value to 2; pushing [bksp] a second time would change the value to 0, and pushing [bksp] again would leave the value as 0

function pressButton(digit: number, button: Button): number {
    switch (button.type) {
        case ButtonKind.Append:
            if (digit === 0) { return button.digit };
            return Number(digit.toString() + button.digit.toString())
        case ButtonKind.Multiply:
            return digit * button.digit;
        case ButtonKind.Divide:
            return Math.floor(digit / button.digit);
        case ButtonKind.ReplaceAll:
            return Number(digit.toString().replaceAll(button.from.toString(), button.to.toString()));
        case ButtonKind.Octal:
            return Number(digit.toString(8));
        case ButtonKind.Backspace:
            if (digit < 10) { return 0 };
            return Number(digit.toString().slice(0, -1));
        default:
            throw new Error("Unrecognized button");
    }
}

function parseButtons(buttons_str: string): Button[] {
    return buttons_str.split(" ").map((button) => parseButton(button.slice(1, -1)));
}

function parseButton(button_str: string): Button {
    let m = button_str.match(/^\*(\d+)$/);
    if (m) {
        return { type: ButtonKind.Multiply, digit: Number(m[1]) };
    }

    m = button_str.match(/^\/(\d+)$/);
    if (m) {
        return { type: ButtonKind.Divide, digit: Number(m[1]) };
    }

    m = button_str.match(/^(\d+)$/);
    if (m) {
        return { type: ButtonKind.Append, digit: Number(m[1]) }
    }

    m = button_str.match(/^(\d+)->(\d+)$/);
    if (m) {
        return { type: ButtonKind.ReplaceAll, from: Number(m[1]), to: Number(m[2]) }
    }

    if (button_str == "oct") {
        return { type: ButtonKind.Octal }
    }

    if (button_str == "bksp") {
        return { type: ButtonKind.Backspace }
    }

    throw new Error("Unrecognized button");
}


function atMost3(buttons: Button[]) {
    let visited = new Set<number>();
    visited.add(0);

    let to_visit = [0];

    for (let i = 0; i < 3; i++) {
        let currently_visited = new Set<number>();

        to_visit.map((digit) => {
            buttons.map((button) => {
                const new_digit = pressButton(digit, button);
                visited.add(new_digit);
                currently_visited.add(new_digit);
            })
        })

        to_visit = currently_visited.keys().toArray();
        currently_visited.clear();
    }

    return visited;
}

function arrSum(array: Array<number>): number {
    return array.reduce((a, b) => a + b, 0)
}

let example = atMost3(parseButtons("[9] [*9] [/2] [1->9] [oct] [bksp]")).keys().toArray();
assert.strictEqual(arrSum(example), 4268);

const buttons_str: string = readFile(import.meta.dirname + '/example.txt');
console.log(`PART 1: ${arrSum(atMost3(parseButtons(buttons_str)).keys().toArray())}`);

// PART 2

function allPossible(buttons: Button[]) {
    let visited = new Set<number>();
    visited.add(0);

    function visit(to_visit: Set<number>) {
        let new_visits = new Set<number>();

        to_visit.forEach((digit) => {
            buttons.forEach((button) => {
                const new_digit = pressButton(digit, button);
                if (new_digit < 10000) {
                    if (!visited.has(new_digit)) {
                        new_visits.add(new_digit);
                    }
                    visited.add(new_digit);
                }
            })
        })

        if (new_visits.size > 0) {
            visit(new_visits)
        }
    }

    visit(visited);

    return visited;
}

example = allPossible(parseButtons("[9] [*9] [/2] [1->9] [oct] [bksp]")).keys().toArray();
assert.strictEqual(arrSum(example), 35332647);

console.log(`PART 1: ${arrSum(allPossible(parseButtons(buttons_str)).keys().toArray())}`);
