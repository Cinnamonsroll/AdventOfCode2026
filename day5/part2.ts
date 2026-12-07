import * as fs from "node:fs";
const folder = "day5";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const buttons = [...fileContent.matchAll(/\[([^\]]+)\]/g)].map(
  (match) => match[1]!,
);
const limit = 9999;

function press(value: number, button: string): number {
  if (button === "oct") return Number(value.toString(8));
  if (button === "bksp") return value < 10 ? 0 : Math.floor(value / 10);
  if (button.startsWith("*")) return value * Number(button.slice(1));
  if (button.startsWith("/")) return Math.floor(value / Number(button.slice(1)));
  if (button.includes("->")) {
    const [from, to] = button.split("->") as [string, string];
    return Number(String(value).replaceAll(from, to));
  }
  return value === 0 ? Number(button) : Number(`${value}${button}`);
}

export function solve() {
  const reached = new Set<number>([0]);
  const queue = [0];

  for (let i = 0; i < queue.length; i++) {
    const value = queue[i]!;
    for (const button of buttons) {
      const result = press(value, button);
      if (result > limit || reached.has(result)) continue;
      reached.add(result);
      queue.push(result);
    }
  }

  let total = 0;
  for (const value of reached) total += value;
  return total;
}