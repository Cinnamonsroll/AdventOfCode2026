import * as fs from "node:fs";
const folder = "day6";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const lines = fileContent.trim().split(/\s+/) as string[];
const graph = new Map<string, Set<string>>();
const anchors: [string, number, number][] = [
  ["1", 47, 30],
  ["2", 29, 59],
  ["3", 56, 35],
];
const target = "2026";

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

function distances(start: string): Map<string, number> {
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

function layout(): Map<string, [number, number]> {
  const corners = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);
  const a = corners[0]!;
  const fromA = distances(a);

  
  const rest = corners.slice(1).sort((x, y) => fromA.get(y)! - fromA.get(x)!);
  const b = rest[1]!;
  const c = rest[2]!;
  const fromB = distances(b);
  const fromC = distances(c);
  const width = fromA.get(b)!;
  const height = fromA.get(c)!;

  const coords = new Map<string, [number, number]>();
  for (const id of graph.keys()) {
    const x = (fromA.get(id)! - fromB.get(id)! + width) / 2;
    const y = (fromA.get(id)! - fromC.get(id)! + height) / 2;
    coords.set(id, [x, y]);
  }
  return coords;
}

export function solve() {
  const coords = layout();
  const [id1, x1, y1] = anchors[0]!;
  const [id2, x2, y2] = anchors[1]!;
  const [id3, x3, y3] = anchors[2]!;
  const p1 = coords.get(id1)!;
  const p2 = coords.get(id2)!;
  const p3 = coords.get(id3)!;

  for (const swap of [false, true]) {
    for (const sx of [1, -1]) {
      for (const sy of [1, -1]) {
        const move = (dx: number, dy: number): [number, number] =>
          swap ? [sx * dy, sy * dx] : [sx * dx, sy * dy];

        const [m2x, m2y] = move(p2[0] - p1[0], p2[1] - p1[1]);
        const [m3x, m3y] = move(p3[0] - p1[0], p3[1] - p1[1]);
        if (m2x !== x2 - x1 || m2y !== y2 - y1) continue;
        if (m3x !== x3 - x1 || m3y !== y3 - y1) continue;

        const p = coords.get(target)!;
        const [dx, dy] = move(p[0] - p1[0], p[1] - p1[1]);
        return `${x1 + dx},${y1 + dy}`;
      }
    }
  }
}