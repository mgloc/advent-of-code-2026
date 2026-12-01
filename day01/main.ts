import * as fs from 'fs';

function readFile(filename: string): number[] {
    const content = fs.readFileSync(filename, 'utf-8');
    const numbers = content.trim().split('\n').map(Number);
    return numbers;
}

const ids = readFile(import.meta.dirname + '/example.txt');
let threes: number[];

function arrayProduct(array: number[]): number {
    return array.reduce((acc, x) => { return acc * x }, 1)
}

function countOccurence(ids: number[]): Map<number, number> {
    const hash: Map<number, number> = new Map();
    ids.forEach((id) => {
        hash.set(id, (hash.get(id) ?? 0) + 1)
    });
    return hash;
}

function threeMostCommon(ids: number[]) {
    const occ = countOccurence(ids);
    const sorted = occ.entries().toArray().toSorted((a, b) => b[1] - a[1]);
    return sorted.map((v) => v[0]).slice(0, 3);
}

threes = threeMostCommon(ids);
console.log(`PART 1: ${threes}; ${arrayProduct(threes)}`);

// PART 2

function threeLeastCommon(ids: number[]) {
    const occ = countOccurence(ids);
    const sorted = occ.entries().toArray().toSorted((a, b) => a[1] - b[1]);
    return sorted.map((v) => v[0]).slice(0, 3);
}

threes = threeLeastCommon(ids);
console.log(`PART 2: ${threes}; ${arrayProduct(threes)}`);
