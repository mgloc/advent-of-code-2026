import assert from 'assert';
import * as fs from 'fs';

function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    const instructions = content.trim().split('\n')[0];
    return instructions;
}

const pattern = "roygbv";
const instructions = readFile(import.meta.dirname + '/example.txt');

function distance(instructions: string): number {
    let d = 0;

    let instruction_index: number = 0;
    let position_index: number = 0;

    for (let instruction of instructions) {
        instruction_index = pattern.indexOf(instruction);
        if (instruction_index <= position_index) {
            d += 6
        }
        d += instruction_index - position_index
        position_index = instruction_index
    }
    return d;
}

assert(distance("roygbv") == 11);
assert(distance("vbgyor") == 30);
assert(distance("vvvvvv") == 35);

console.log(`PART 1: ${distance(instructions)}`);

// PART 2

// const pattern = "roygbv";

function distanceMax(instructions: string): number {
    // Aggregate instructions
    const instruction_bag = [0, 0, 0, 0, 0, 0];
    for (let instruction of instructions) {
        instruction_bag[pattern.indexOf(instruction)] += 1;
    }


    let d = 0;
    let latest_position_index = 0;

    for (let i of [0, 5, 4, 3, 2, 1]) {
        if (instruction_bag[i] == 0) {
            continue
        }

        // Instruction to move from old to new position
        if (i <= latest_position_index) {
            d += 6 - latest_position_index
        }
        d += i
        latest_position_index = i;

        // Remaining instructions
        d += 6 * (instruction_bag[i] - 1)
    }
    return d;
};


assert(distanceMax("vrvbvg") == 33);
assert(distanceMax("groovyyoyo") == 55);
assert(distanceMax("roygbvroygbvroygbv") == 103);

console.log(`PART 2: ${distanceMax(instructions)}`);
