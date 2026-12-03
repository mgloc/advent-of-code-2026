import assert from 'node:assert';
import * as fs from 'fs';


function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    return content.trim();
}


const forest = readFile(import.meta.dirname + '/example.txt');

function stringToMap(str: string): number[][] {
    const lines = str.trim().split('\n');
    const n = lines.length;
    const m = lines[0].trim().length;

    // initialize (n rows; m columns) matrix
    const map = new Array(n).fill(false).map(() => new Array(m).fill(false));

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
            if (lines[i][j] === "#") {
                map[i][j] = true;
            }
        }
    }

    return map;
}

function countSquares(map: number[][]): number {
    const n = map.length;
    const m = map[0].length;

    let count = 0;

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
            if (!map[i][j]) {
                continue
            }

            let max_square_size = Math.min(n - i, m - j);

            for (let jj = j + 1; jj < j + max_square_size; jj++) {
                // We have i,j -> do we have i,jj; ii,j and ii,jj ?
                const ii = i + (jj - j);
                if (map[i][jj] && map[ii][j] && map[ii][jj]) {
                    count += 1
                    // console.log(i, j, ii, jj);
                }
            }
        }
    }
    return count;
}

assert.strictEqual(countSquares(stringToMap(`
#.###
.##.#
##.##
.#.#.
.##.#
`)), 1)

assert.strictEqual(countSquares(stringToMap(`
#..#
.##.
.##.
#..#
`)), 2)

assert.strictEqual(countSquares(stringToMap(`
#...#..
.......
..#...#
.......
#...#..
.......
..#...#
`)), 2)

assert.strictEqual(countSquares(stringToMap(`
#.#.#
.....
#.#.#
.....
#.#.#
`)), 5)

assert.strictEqual(countSquares(stringToMap(`
#####
#####
#####
#####
#####
`)), 30)


console.log(`PART 1: ${countSquares(stringToMap(forest))}`);

// PART 2

function countRotatedSquares(map: number[][]): number {
    const n = map.length;
    const m = map[0].length;

    let count = 0;

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
            if (!map[i][j]) {
                continue
            }

            for (let l = 1; l < m - j; l++) {
                for (let k = 0; k < n - l - i && k <= j; k++) {
                    let i1 = i + k;
                    let j1 = j + l;

                    let i2 = i + l + k;
                    let j2 = j + l - k;

                    let i3 = i + l;
                    let j3 = j - k;

                    if (map[i1][j1] && map[i2][j2] && map[i3][j3]) {
                        count += 1
                    }
                }
            }
        }
    }
    return count;
}


assert.strictEqual(countRotatedSquares(stringToMap(`
#######
#######
#######
#######
#######
#######
#######
`)), 196)


console.log(`PART 2: ${countRotatedSquares(stringToMap(forest))}`);
