import { seed, start, length, step } from "./part1.js";
import { ink } from "../visualization.js";

export const delay = 130;
export function* visualize() {
  let value = seed;
  for (let n = 1; value.length < start - 1 + length; n++) {
    const next = step(value, n);
    const copy = value.slice(n - 1, 2 * n - 1);
    const reverse = next.slice(value.length);
    const preview = (s: string) => s.length <= 32 ? s : s.slice(0, 14) + "..." + s.slice(-14);
    yield [`Password tape   |   step ${n}`, "",
      "Read     " + value.slice(Math.max(0, n - 7), n - 1) + ink("[" + preview(copy) + "]", "96"),
      "Reverse  " + ink(preview(reverse), "93"),
      "Append   ..." + value.slice(-12) + ink("[" + preview(reverse) + "]"),
      "", `Tape length ${value.length} -> ${next.length}   |   need ${start - 1 + length}`].join("\n");
    value = next;
  }
  const password = value.slice(start - 1, start - 1 + length);
  yield [`Password tape   |   characters ${start}-${start + length - 1}`, "",
    value.slice(Math.max(0, start - 10), start - 1) + ink("[" + password + "]") + value.slice(start - 1 + length, start + length + 7)].join("\n");
  return password;
}
