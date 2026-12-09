import { buttons, press } from "./part1.js";
import { ink } from "../visualization.js";

export const delay = 58;
export function* visualize() {
  let current = new Set([0]);
  const reached = new Set(current);
  let sum = 0;
  for (let depth = 1; depth <= 3; depth++) {
    const next = new Set<number>();
    for (const value of current) {
      for (const [i, button] of buttons.entries()) {
        const result = press(value, button);
        next.add(result);
        const fresh = !reached.has(result);
        if (fresh) {
          reached.add(result);
          sum += result;
        }
        const keys = buttons.map((key, j) => j === i ? ink(">" + key.padStart(4) + "<") : " " + key.padStart(4) + " ");
        const keypad = [];
        for (let k = 0; k < keys.length; k += 3) keypad.push("  " + keys.slice(k, k + 3).join(" "));
        yield [`Calculator   |   press ${depth}/3`, "", "  +--------------------+",
          "  |" + ink(String(result).padStart(19)) + " |", "  +--------------------+",
          ...keypad, "", `${value} --[${button}]--> ${result}   ${fresh ? "NEW" : "seen"}`,
          `Distinct displays ${reached.size}   |   sum ${sum}`].join("\n");
      }
    }
    current = next;
  }
  return sum;
}
