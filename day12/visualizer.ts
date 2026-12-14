import { solve, type Level } from "./part1.js";
import { bar, ink } from "../visualization.js";

export const delay = 45;

const ROWS = 8;

export function* visualize() {
  const levels: Level[] = [];
  const answer = solve((level) => levels.push(level));
  const topLog = Math.log10(levels.at(-1)!.distance);

  function picture(index: number) {
    const done = Math.min(index + 1, levels.length);
    const level = levels[Math.max(0, Math.min(index, levels.length - 1))]!;
    const channel = level.ports.map((p) => "NESW"[p.side]!.toString() + "@" + p.pos).join(" <-> ");
    const lines = [
      `Recursive workshop  |  expansion ${done}/${levels.length}  |  the map grows 19x every step`,
      `${bar(done, levels.length, 12)}  distance ${level.distance}  (${level.perRoom.toFixed(1)} steps per room)`,
      "",
      `deployed map: ${level.rooms}x${level.rooms} rooms, ${level.walls}x${level.walls} walls`,
      `only way through: ${channel}`,
      "",
    ];
    for (let row = ROWS; row >= 1; row--) {
      let line = "";
      for (let i = 0; i < levels.length; i++) {
        const height = Math.round(Math.log10(levels[i]!.distance) / topLog * ROWS);
        if (i > index) line += "  ";
        else line += height >= row ? ink(i === index ? "@" : "#", i === index ? "1;93" : "92") + " " : "  ";
      }
      const scale = (row * topLog / ROWS).toFixed(1);
      lines.push(line + ` 1e${scale}`);
    }
    lines.push(
      "  " + levels.map((_, i) => (i === index ? ink("@", "1;93") : i < index ? "#" : ".")).join("") + "   expansion number",
      "@ shown   # solved   . pending   bars: log10 distance",
    );
    if (index === levels.length - 1) {
      lines.push("", `The receiving department is ${answer} steps from the front door.`);
    }
    return lines.join("\n");
  }

  yield picture(-1);
  for (let index = 0; index < levels.length; index++) yield picture(index);
  yield picture(levels.length);
  return answer;
}
