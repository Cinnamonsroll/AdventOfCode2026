import { visualize } from "./day11/visualizer.js";
import { solve } from "./day11/part1.js";

const frames = visualize();
const saved: string[] = [];
let result = frames.next();
while (!result.done) {
  saved.push(result.value);
  result = frames.next();
}

const lengths = new Set(saved.map((f) => f.split("\n").length));
const widths = saved.map((f) => Math.max(...f.split("\n").map((l) => l.length)));
const bad = saved.filter((f) => /undefined|NaN|Infinity|\r/.test(f));

console.log("frames:", saved.length);
console.log("answer:", result.value, "| matches solve():", result.value === solve());
console.log("frame line-counts:", [...lengths].sort((a, b) => a - b).join(","));
console.log("max frame width:", Math.max(...widths));
console.log("frames with undefined/NaN/Infinity/CR:", bad.length);

const plain = (frame: string) => frame.replace(/\x1b\[[\d;]*m/g, "");
console.log("--- first frame ---\n" + plain(saved[0]!));
console.log("--- frame 60 ---\n" + plain(saved[60]!));
console.log("--- final frame ---\n" + plain(saved.at(-1)!));
