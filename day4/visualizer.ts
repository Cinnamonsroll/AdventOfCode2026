import { barcodes, minPeriod } from "./part1.js";
import { bar, rainbow, ink } from "../visualization.js";

export function* visualize() {
  let total = 0;
  for (const [i, barcode] of barcodes.entries()) {
    const period = minPeriod(barcode);
    const pattern = Array<string>(period).fill("?");
    for (const [j, color] of [...barcode].entries()) {
      if (color !== "?") pattern[j % period] = color;
    }
    total += period;
    const groups: string[] = [];
    for (let j = 0; j < Math.min(barcode.length, period * 5); j += period) {
      groups.push(String(j + 1).padStart(4) + " | " + rainbow(barcode.slice(j, j + Math.min(period, 48))));
    }
    yield [`Barcode ${i + 1}/${barcodes.length}  ${bar(i + 1, barcodes.length)}`, "",
      "Position  Stripes aligned by period", ...groups, "",
      "Repeat    " + rainbow(pattern.slice(0, 48).join("")), ink(`Period ${period}   |   running sum ${total}`)].join("\n");
  }
  return total;
}
