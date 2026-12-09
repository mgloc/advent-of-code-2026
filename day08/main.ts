import * as fs from 'fs';
import assert from 'node:assert';

type PasswordConfig = {
    seed: string,
    start: number,
    length: number,
}

function readFile(filename: string): PasswordConfig {
    const content = fs.readFileSync(filename, 'utf-8');

    const seed = /Seed: (\w+)/.exec(content)?.[1];
    const start = /Password start: (\d+)/.exec(content)?.[1];
    const length = /Password length: (\d+)/.exec(content)?.[1];

    if (seed === undefined || start === undefined || length === undefined) {
        throw new Error(`Invalid input file: ${filename}`);
    }

    return { seed, start: Number(start), length: Number(length) };
}


function generatePassword(cfg: PasswordConfig): string {
    let str = cfg.seed;

    let n = 1;
    while (str.length < cfg.start + cfg.length) {
        str = str.concat(str.slice(n - 1, 2 * n - 1).split("").reverse().join(""));
        n += 1;
    }

    return str.slice(cfg.start - 1, cfg.start - 1 + cfg.length);
}

const testPasswordConfig: PasswordConfig = {
    seed: "abcde",
    start: 60,
    length: 8,
}

assert.strictEqual(generatePassword(testPasswordConfig), "dceacbed");

const passwordConfig = readFile(import.meta.dirname + '/example.txt');

console.log(generatePassword(passwordConfig));
