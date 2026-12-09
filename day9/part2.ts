import * as fs from "node:fs";
const folder = "day9";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const rows = fileContent.trim().split(/\r?\n/);

const north = 1,
  east = 2,
  south = 4,
  west = 8;
const shapes = new Map([
  ["|", north | south],
  ["-", east | west],
  ["F", east | south],
  ["7", south | west],
  ["L", north | east],
  ["J", north | west],
]);
const times = new Map([
  [north | south, 2],
  [east | west, 3],
  [east | south, 5],
  [south | west, 7],
  [north | east, 11],
  [north | west, 13],
]);

export function solve() {
  const width = rows[0]!.length + 2;
  const offsets = [-width, 1, width, -1];
  const ends = [north, east, south, west];
  const cells: number[] = [];
  const initial: number[][] = Array.from(
    { length: width * (rows.length + 2) },
    () => [0],
  );
  for (const [y, row] of rows.entries()) {
    for (const [x, tile] of [...row].entries()) {
      if (tile === "#") continue;
      const i = (y + 1) * width + x + 1;
      cells.push(i);
      initial[i] = tile === "." ? [...shapes.values()] : [shapes.get(tile)!];
    }
  }

  function repair(board: number[][]): number[][] | undefined {
    while (true) {
      let changed = false;
      let branch = -1;
      const parent = new Int32Array(board.length).fill(-1);
      function root(i: number): number {
        while (parent[i]! >= 0) {
          if (parent[parent[i]!]! >= 0) parent[i] = parent[parent[i]!]!;
          i = parent[i]!;
        }
        return i;
      }

      for (const i of cells) {
        let options = board[i]!;
        for (const [d, end] of ends.entries()) {
          const neighbor = board[i + offsets[d]!]!;
          const opposite = ends[(d + 2) % 4]!;
          options = options.filter((shape) =>
            neighbor.some(
              (other) => Boolean(shape & end) === Boolean(other & opposite),
            ),
          );
        }
        if (!options.length) return;
        if (options.length < board[i]!.length) changed = true;
        board[i] = options;

        for (const d of [1, 2]) {
          if (!options.every((shape) => shape & ends[d]!)) continue;
          const a = root(i),
            b = root(i + offsets[d]!);
          if (a === b) {
            if (-parent[a]! < cells.length) return;
          } else {
            parent[a] = parent[a]! + parent[b]!;
            parent[b] = a;
          }
        }
      }

      for (const i of cells) {
        const options = board[i]!;
        if (options.length === 1) continue;
        const allowed = options.filter((shape) => {
          const components = [root(i)];
          let size = -parent[components[0]!]!;
          let closes = false;
          for (const [d, end] of ends.entries()) {
            if (!(shape & end) || options.every((other) => other & end))
              continue;
            const neighbor = i + offsets[d]!;
            if (board[neighbor]!.every((other) => other & ends[(d + 2) % 4]!))
              continue;
            const component = root(neighbor);
            if (components.includes(component)) closes = true;
            else {
              components.push(component);
              size -= parent[component]!;
            }
          }
          return !closes || size === cells.length;
        });
        if (!allowed.length) return;
        if (allowed.length < options.length) changed = true;
        board[i] = allowed;
        if (
          allowed.length > 1 &&
          (branch < 0 || allowed.length < board[branch]!.length)
        )
          branch = i;
      }
      if (changed) continue;
      if (branch < 0) return board;
      for (const shape of board[branch]!) {
        const next = board.slice();
        next[branch] = [shape];
        const solution = repair(next);
        if (solution) return solution;
      }
      return;
    }
  }

  const board = repair(initial)!;
  let total = 0;
  for (const i of cells) {
    const x = (i % width) - 1;
    const y = Math.floor(i / width) - 1;
    total += times.get(board[i]![0]!)! * (1 + y + 1000 * x);
  }
  return total;
}
