import { grid, solve } from "./part1.js";
import { ink, viewport } from "../visualization.js";

export function* visualize() {
  const matches = grid.map(() => [] as { col: number; side: number }[]);
  const total = solve((row, col, side) => matches[row]!.push({ col, side }));
  const { width, height } = viewport(grid[0]!.length, grid.length);
  const projectX = (x: number) => Math.floor(x * width / grid[0]!.length);
  const projectY = (y: number) => Math.floor(y * height / grid.length);
  const map = Array.from({ length: height }, () => Array<string>(width).fill(" "));
  for (const [y, row] of grid.entries()) {
    for (const [x, cell] of [...row].entries()) {
      if (cell === "#") map[projectY(y)]![projectX(x)] = ".";
    }
  }

  let count = 0;
  for (const [row, hits] of matches.entries()) {
    for (const hit of [undefined, ...hits]) {
      const top = projectY(row);
      const canvas = map.map(line => [...line]);
      canvas[top]!.fill(ink("-", "36"));
      if (hit) {
        count++;
        const left = projectX(hit.col), right = projectX(hit.col + hit.side);
        const bottom = projectY(row + hit.side);
        for (let x = left; x <= right; x++) canvas[top]![x] = canvas[bottom]![x] = ink("-");
        for (let y = top; y <= bottom; y++) canvas[y]![left] = canvas[y]![right] = ink("|");
        for (const y of [top, bottom]) for (const x of [left, right]) canvas[y]![x] = ink("+", "1;92");
      }
      yield [`Square scan   |   row ${row + 1}/${grid.length}   |   found ${count}`,
        ". occupied region   --- scan row   + square corners", "",
        ...canvas.map(line => line.join("")), "",
        hit ? `Match at row ${row + 1}, column ${hit.col + 1}   |   side ${hit.side}` : "Scanning for an upper-left corner"].join("\n");
    }
  }
  return total;
}
