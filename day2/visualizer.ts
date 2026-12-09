import { instructions, path, steps } from "./part1.js";
import { ink, rainbow } from "../visualization.js";

export const delay = 48;
export function* visualize() {
  let cursor = 0, distance = 0;
  for (const [i, target] of [...instructions].entries()) {
    const hops = steps(cursor, path.indexOf(target));
    for (let hop = i === 0 ? 0 : 1; hop <= hops; hop++) {
      if (hop > 0) {
        cursor = (cursor + 1) % path.length;
        distance++;
      }
      const rail = [...path].map((c, j) => j === cursor ? "[" + rainbow(c.toUpperCase()) + "]" : " " + rainbow(c) + " ");
      const left = Math.max(0, i - 12);
      yield [`Rainbow track   |   instruction ${i + 1}/${instructions.length}`, "",
        "Input   " + rainbow(instructions.slice(left, i)) + "[" + rainbow(target.toUpperCase()) + "]" + rainbow(instructions.slice(i + 1, i + 14)),
        "", "  " + rail.join("-->"), "   " + "      ".repeat(cursor) + ink("^", "1;97"),
        "   +<----------------------------+", "",
        `Target ${target.toUpperCase()}   |   hop ${hop}/${hops}   |   distance ${distance}`].join("\n");
    }
  }
  return distance;
}
