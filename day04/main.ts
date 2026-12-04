import assert from 'node:assert';
import * as fs from 'fs';


function readFile(filename: string): string {
    const content = fs.readFileSync(filename, 'utf-8');
    return content.trim();
}

const barcodes = readFile(import.meta.dirname + '/example.txt');

// Compare two barcodes, interpreting ? as a wildcard
function barcode_eq(barcode_a: string, barcode_b: string) {
    if (barcode_a.length !== barcode_b.length) return false

    for (let i = 0; i < barcode_a.length; i++) {
        if (barcode_a[i] !== barcode_b[i] && barcode_a[i] !== "?" && barcode_b[i] !== "?") return false
    }
    return true
}

function merge_barcode(barcode_a: string, barcode_b: string): string {
    if (barcode_a.length !== barcode_b.length) throw new Error();

    let merged_barcode = "";
    for (let i = 0; i < barcode_a.length; i++) {
        merged_barcode += barcode_a[i] === "?" ? barcode_b[i] : barcode_a[i];
    }

    return merged_barcode;
}

function minInstructions(barcode: string): number {
    if (barcode.length == 0) { return 0 };

    for (let sequence_size = 1; sequence_size < barcode.length; sequence_size++) {
        let sequence = barcode.slice(0, sequence_size);

        let barcode_ptr = 0;

        while (barcode_ptr < barcode.length) {

            let barcode_slice = barcode.slice(barcode_ptr, barcode_ptr + sequence_size);
            let sequence_slice = sequence.slice(0, barcode_slice.length);
            sequence = merge_barcode(sequence_slice, barcode_slice);

            if (!barcode_eq(barcode_slice, sequence_slice)) break;

            barcode_ptr += sequence_size;
            if (barcode_ptr >= barcode.length) {
                return sequence_size;
            }
        }
    }

    return barcode.length;
}

function countIntructions(barcodes: string): number {
    return barcodes.trim().split("\n").map((barcode) => minInstructions(barcode)).reduce((sum, x) => sum + x, 0);
}

assert.strictEqual(minInstructions("rgbrgbrgbr"), 3);
assert.strictEqual(minInstructions("?rv"), 2);
assert.strictEqual(minInstructions("o??v???y"), 5);
assert.strictEqual(minInstructions("??bg?v??"), 4);
assert.strictEqual(minInstructions("??b?????"), 1);
assert.strictEqual(minInstructions("???"), 1);

console.log(`PART 1: ${countIntructions(barcodes)}`);

// PART 2

function big_trim(str: string): string {
    return str.replaceAll("\n", "").trim();
}


console.log(`PART 2: ${minInstructions(big_trim(barcodes))}`);
