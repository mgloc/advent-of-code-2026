import * as fs from 'fs';
import assert from 'node:assert';

function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    return content.trim();
}

const example: string = readFile(import.meta.dirname + '/example.txt');

const test_1 = `
...#..
......
F...F.
L..7..
......
...#..
`.trim();

const test_2 = `
..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........
`.trim();

function parseBoard(str: string): string[][] {
    return str.split("\n").map((row) => row.split(""));
}

function fillBoard(board: string[][]): string[][] {
    const n = board.length;
    const m = board[0].length;
    const boardCount: number[][] = new Array(n).fill(() => new Array(m));

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
            if (board[i][j] !== ".") {
                continue
            }


        }
    }

    return []
}

// for each broken tile
// count connection to tile, and connections to broken tile
//
// the broken can be connected if
//    c_broken == 2, c_tile == 0 -> we connect the 2 broken
//    c_broken == 1, c_tile == 1 -> we connect to tile and broken
//    c_broken == _, c_tile == 2 -> we connect to tiles
//
// create a stack with each tiles that satifies
// while (stack not empty)
//    pop tile
//    connect the tile
//    for each surrounding broken tiles
//       update c_broken = c_broken - 1
//       add to stack if satifies
//
// do the math
