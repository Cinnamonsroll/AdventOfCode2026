import * as fs from "node:fs";
const folder = "day6";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const lines = fileContent.trim().split(/\s+/) as string[];
export const graph = new Map<string, Set<string>>();

function connect(a: string, b: string) {
  if (!graph.has(a)) graph.set(a, new Set());
  graph.get(a)!.add(b);
}

for (const line of lines) {
  const [light, rest] = line.split("-") as [string, string];
  for (const other of rest.split(",")) {
    connect(light, other);
    connect(other, light);
  }
}

export function distances(start: string): Map<string, number> {
  const dist = new Map<string, number>([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i]!;
    for (const next of graph.get(node)!) {
      if (dist.has(next)) continue;
      dist.set(next, dist.get(node)! + 1);
      queue.push(next);
    }
  }
  return dist;
}

export function solve() {
  const corners = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);
  const a = corners[0]!;
  const fromA = distances(a);

  const rest = corners.slice(1).sort((x, y) => fromA.get(y)! - fromA.get(x)!);
  const fromB = distances(rest[1]!);
  const fromC = distances(rest[2]!);

  for (const id of graph.keys()) {
    const d = fromA.get(id)!;
    if (d === fromB.get(id) && d === fromC.get(id)) return id;
  }
}
