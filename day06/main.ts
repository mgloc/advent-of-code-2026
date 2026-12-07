import * as fs from 'fs';
import assert from 'node:assert';

function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    return content.trim();
}

let assert_example = `
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`.trim()

type Graph = Map<number, Set<number>>;

function parseLine(line: string): [number, number[]] {
    const [key, links] = line.split("-");
    return [Number(key), links.split(",").map((n) => Number(n))];
}

function parseGraph(str: string) {
    let graph = new Map<number, Set<number>>()
    str.split("\n").forEach((line) => {
        let [number, links] = parseLine(line);
        graph.set(number, new Set(links));
    })

    // Add connections on each node both-ways
    // 1 -> 2
    // => 2 --> 1
    graph.keys().forEach((key) => {
        const connections = graph.get(key);
        connections?.forEach((connection) => {
            let connection_connections = graph.get(connection);
            if (connection_connections === undefined) {
                graph.set(connection, new Set([key]));
            } else {
                connection_connections.add(key);
            }
        });
    })

    return graph;
}


function removeValueFromGraph(graph: Graph, values: number[]): void {
    values.forEach((value) => {
        const neighboors = graph.get(value) || new Set();
        graph.delete(value);
        neighboors.forEach((neighboor) => {
            graph.get(neighboor)?.delete(value);
        });
    });
}

const example: string = readFile(import.meta.dirname + '/example.txt');

function center(graph_str: string) {
    const graph = parseGraph(graph_str);

    while (graph.size > 1) {
        let border_nodes = graph.entries().filter((value) => value[1].size === 2 || value[1].size === 3).map((value) => value[0]);
        removeValueFromGraph(graph, border_nodes.toArray());
    }


    return graph.entries().toArray()[0][0];
}

console.log(`PART 1: ${center(example)}`);

// PART 2

function neighboors(a: number, graph: Graph): number[] {
    return graph.get(a)?.keys().toArray() ?? [];
}

function countNeighboorsIgnoring(a: number, graph: Graph, ignoring: Set<number> = new Set()): number {
    return graph.get(a)?.keys().filter((n) => !ignoring.has(n)).toArray().length ?? 4
}

function isSide(a: number, graph: Graph, ignoring: Set<number> = new Set()): boolean {
    return countNeighboorsIgnoring(a, graph, ignoring) <= 3
}

function isCorner(a: number, graph: Graph): boolean {
    return countNeighboorsIgnoring(a, graph) <= 2
}


function possibleGrids(graph: Graph): number[][][] {
    // Compute square size
    const n = Math.floor(Math.sqrt(graph.size));

    const corners = graph.keys()
        .filter((node) => isCorner(node, graph))
        .toArray();

    let possible_grids = [];
    for (let corner of corners) {
        let corner_neighboors = neighboors(corner, graph);
        for (let corner_neighboor of corner_neighboors) {
            const visited = new Set<number>([corner, corner_neighboor]);
            const grid = Array.from({ length: n }, () => new Array(n).fill(-1));
            grid[0][0] = corner;
            grid[0][1] = corner_neighboor;

            for (let col = 2; col < n; col++) {
                grid[0][col] = neighboors(grid[0][col - 1], graph)
                    .filter((neighboor) => !visited.has(neighboor) && isSide(neighboor, graph))[0];
                visited.add(grid[0][col]);
            }

            for (let row = 1; row < n; row++) {
                for (let col = 0; col < n; col++) {
                    grid[row][col] = neighboors(grid[row - 1][col], graph)
                        .filter((neighboor) => !visited.has(neighboor))[0];
                    visited.add(grid[row][col]);
                }
            }
            possible_grids.push(grid);
        }
    }

    return possible_grids;
}

function findCoords(value: number, grid: number[][]) {
    if (grid.length === 0) {
        return null;
    }

    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[0].length; j++) {
            if (grid[i][j] === value) {
                return [i, j];
            }
        }
    }
    return null;
}

const all_possible_grids = possibleGrids(parseGraph(example))
all_possible_grids.find((grid) => {
    const array_coordinates = [1, 2, 3].map((node) => findCoords(node, grid)!);
    const grid_coordinates = [
        [47, 30],
        [29, 59],
        [56, 35]
    ];

    const dist = (a: number[], b: number[]) => [(a[0] - b[0]), (a[1] - b[1])];
    const pairs = [[0, 1], [0, 2], [1, 2]];
    const array_distances = pairs.map(([i, j]) => dist(array_coordinates[i], array_coordinates[j]));
    const grid_distances = pairs.map(([i, j]) => dist(grid_coordinates[i], grid_coordinates[j]));

    let k: number | null = null;
    if (array_distances.every((d, idx) => d.every((delta, axis) => {
        const gridDelta = grid_distances[idx][axis];
        if (delta === 0) {
            return gridDelta === 0;
        }
        const ratio = gridDelta / delta;
        if (k === null) {
            k = ratio;
        }
        return ratio === k;
    }))) {
        const [i, j] = findCoords(2026, grid)!;
        const scale = k ?? 1;
        const x = grid_coordinates[0][0] + scale * (i - array_coordinates[0][0]);
        const y = grid_coordinates[0][1] + scale * (j - array_coordinates[0][1]);
        console.log(`PART 2: ${x},${y}`);
        return true;
    };
    return false;
})

