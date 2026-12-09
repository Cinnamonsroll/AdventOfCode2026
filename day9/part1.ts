import * as fs from "node:fs";
const folder = "day9";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const rows = fileContent.trim().split(/\r?\n/);

const traces = [
  { shape: "|", ends: "NS", time: 2 },
  { shape: "-", ends: "WE", time: 3 },
  { shape: "F", ends: "SE", time: 5 },
  { shape: "7", ends: "SW", time: 7 },
  { shape: "L", ends: "NE", time: 11 },
  { shape: "J", ends: "NW", time: 13 },
];
const directions = [
  { dx: 0, dy: -1, end: "N", opposite: "S" },
  { dx: 0, dy: 1, end: "S", opposite: "N" },
  { dx: -1, dy: 0, end: "W", opposite: "E" },
  { dx: 1, dy: 0, end: "E", opposite: "W" },
];

export function solve(onPass?: (board: string[][]) => void) {
  const board = rows.map((row) => [...row]);
  onPass?.(board);
  let changed = true;

  while (changed) {
    changed = false;
    for (const [y, row] of board.entries()) {
      for (const [x, tile] of row.entries()) {
        if (tile !== ".") continue;

        let candidates = traces;
        for (const { dx, dy, end, opposite } of directions) {
          const neighbor = board[y + dy]?.[x + dx];
          if (neighbor === ".") continue;
          const trace = traces.find((t) => t.shape === neighbor);
          const connects = trace?.ends.includes(opposite) ?? false;
          candidates = candidates.filter(
            (t) => t.ends.includes(end) === connects,
          );
        }
        if (candidates.length === 1) {
          row[x] = candidates[0]!.shape;
          changed = true;
        }
      }
    }
    if (changed) onPass?.(board);
  }

  let total = 0;
  for (const [y, row] of board.entries()) {
    for (const [x, tile] of row.entries()) {
      const trace = traces.find((t) => t.shape === tile);
      if (trace) total += trace.time * (1 + y + 1000 * x);
    }
  }
  return total;
}
