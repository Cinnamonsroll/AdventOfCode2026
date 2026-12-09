import * as fs from "node:fs";
const folder = "day7";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const lines = fileContent.trim().split(/\r?\n/) as string[];

type Point = [number, number];
type Rule =
  | { kind: "offset"; from: string; dx: number; dy: number }
  | { kind: "between"; a: string; b: string };

const known = new Map<string, Point>();
export const rules = new Map<string, Rule>();

for (const line of lines) {
  const at = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/);
  if (at) {
    known.set(at[1]!, [Number(at[2]), Number(at[3])]);
    continue;
  }
  const offset = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/);
  if (offset) {
    rules.set(offset[1]!, {
      kind: "offset",
      from: offset[4]!,
      dx: Number(offset[2]),
      dy: Number(offset[3]),
    });
    continue;
  }
  const between = line.match(/^(\w+) is between (\w+) and (\w+)$/);
  if (between) {
    rules.set(between[1]!, { kind: "between", a: between[2]!, b: between[3]! });
  }
}

export function locate(name: string): Point {
  const stack = [name];
  while (stack.length > 0) {
    const current = stack[stack.length - 1]!;
    if (known.has(current)) {
      stack.pop();
      continue;
    }

    const rule = rules.get(current)!;
    const deps = rule.kind === "offset" ? [rule.from] : [rule.a, rule.b];
    const missing = deps.filter((dep) => !known.has(dep));
    if (missing.length > 0) {
      stack.push(...missing);
      continue;
    }

    if (rule.kind === "offset") {
      const [x, y] = known.get(rule.from)!;
      known.set(current, [x + rule.dx, y + rule.dy]);
    } else {
      const [ax, ay] = known.get(rule.a)!;
      const [bx, by] = known.get(rule.b)!;
      known.set(current, [(ax + bx) / 2, (ay + by) / 2]);
    }
    stack.pop();
  }
  return known.get(name)!;
}

export function solve() {
  const [x, y] = locate("SHOVEL");
  return `${x},${y}`;
}
