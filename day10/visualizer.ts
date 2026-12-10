import { solve, type Region } from "./part1.js";
import { bar, ink } from "../visualization.js";

export const delay = 45;
export const fullFrame = true;

export function* visualize() {
  const regions: Region[] = [];
  const total = solve((region) => regions.push(region));

  for (const [index, { rows, minimum, moves }] of regions.entries()) {
    const width = rows[0]!.length;
    const tiles = rows.join("");
    const occupied = new Set<number>();
    for (let tile = 0; tile < tiles.length; tile++) {
      if (tiles[tile] === "@") occupied.add(tile);
    }
    const trail = new Uint8Array(tiles.length);
    let steps = 0;
    let sheltered = 0;
    let status = "Robots ready";

    function picture(active = -1) {
      const lines = [
        `Icy Expanse  |  region ${index + 1}/${regions.length}  |  sheltered ${sheltered}/${occupied.size}`,
        `${bar(steps, minimum, 12)} ${steps}/${minimum} instructions`,
        "",
      ];
      for (let y = 0; y < rows.length; y++) {
        let line = "";
        for (let x = 0; x < width; x++) {
          const tile = y * width + x;
          const shelter = tiles[tile] === "S";
          if (occupied.has(tile)) {
            line += ink(shelter ? "O" : "@", tile === active ? "1;93" : shelter ? "1;92" : "96");
          } else if (shelter) line += ink("S", "94");
          else if (trail[tile]) line += ink(["", "-", "|", "+"][trail[tile]!]!);
          else line += ink(tiles[tile] === "#" ? "#" : ".", "90");
        }
        lines.push(line);
      }
      lines.push(status, "@ robot   O sheltered   S shelter   # crystal   -|+ route");
      return lines.join("\n");
    }

    yield picture();
    for (const { from, to } of moves) {
      const x = to % width;
      const y = Math.floor(to / width);
      const mark = y === Math.floor(from / width) ? 1 : 2;
      trail[from] = trail[from]! | mark;
      trail[to] = trail[to]! | mark;
      occupied.delete(from);
      occupied.add(to);
      if (tiles[from] === "S") sheltered--;
      if (tiles[to] === "S") sheltered++;
      steps++;
      status = `Robot moved to row ${y + 1}, col ${x + 1}`;
      yield picture(to);
    }
    status = "All robots sheltered";
    yield picture();
  }

  return total;
}
