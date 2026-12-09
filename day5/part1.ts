import * as fs from "node:fs";
const folder = "day5";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
export const buttons = [...fileContent.matchAll(/\[([^\]]+)\]/g)].map(
  (match) => match[1]!,
);

export function press(value: number, button: string): number {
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

export function solve(onLayer?: (depth: number, current: Set<number>, next: Set<number>, reached: Set<number>) => void) {
  const reached = new Set<number>([0]);
  let current = new Set<number>([0]);

  for (let presses = 0; presses < 3; presses++) {
    const next = new Set<number>();
    for (const value of current) {
      for (const button of buttons) {
        const result = press(value, button);
        next.add(result);
        reached.add(result);
      }
    }
    onLayer?.(presses + 1, current, next, reached);
    current = next;
  }

  let total = 0;
  for (const value of reached) total += value;
  return total;
}
