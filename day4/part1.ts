import * as fs from "node:fs";
const folder = "day4";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
export const barcodes = fileContent.trim().split(/\s+/) as string[];

export function minPeriod(barcode: string): number {
  const n = barcode.length;
  const conflicts = new Set<number>();

  for (let p = 1; p < n; p++) {
    let skip = false;
    for (const d of conflicts) {
      if (d % p === 0) {
        skip = true;
        break;
      }
    }
    if (skip) continue;

    let ok = true;
    for (let r = 0; r < p && ok; r++) {
      let color: string | undefined;
      let firstAt = 0;
      for (let i = r; i < n; i += p) {
        const c = barcode[i]!;
        if (c === "?") continue;
        if (color === undefined) {
          color = c;
          firstAt = i;
        } else if (c !== color) {
          conflicts.add(i - firstAt);
          ok = false;
          break;
        }
      }
    }
    if (ok) return p;
  }
  return n;
}

export function solve() {
  let total = 0;
  for (let i = 0; i < barcodes.length; i++) {
    const barcode = barcodes[i]!;
    total += minPeriod(barcode);
  }
  return total;
}
