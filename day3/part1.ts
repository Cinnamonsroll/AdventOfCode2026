import * as fs from "node:fs";
const folder = "day3";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
export const grid = fileContent.trim().split(/\s+/) as string[];

export function solve(onSquare?: (r: number, c: number, k: number, count: number) => void) {
  let squares = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r]!.length; c++) {
      if (grid[r]![c] !== "#") continue;
      for (let k = 1; r + k < grid.length && c + k < grid[r]!.length; k++) {
        if (
          grid[r]![c + k] === "#" &&
          grid[r + k]![c] === "#" &&
          grid[r + k]![c + k] === "#"
        ) {
          squares++;
          onSquare?.(r, c, k, squares);
        }
      }
    }
  }
  return squares;
}
