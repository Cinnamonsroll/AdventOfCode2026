import * as fs from "node:fs";

const folder = "day10";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");

type Move = { from: number; to: number };
type Edge = { to: number; cost: number; capacity: number; reverse: Edge };
export type Region = { rows: string[]; minimum: number; moves: Iterable<Move> };

function connect(
  graph: Edge[][],
  from: number,
  to: number,
  capacity: number,
  cost: number,
) {
  const edge = { to, cost, capacity } as Edge;
  const reverse: Edge = { to: from, cost: -cost, capacity: 0, reverse: edge };
  edge.reverse = reverse;
  graph[from]!.push(edge);
  graph[to]!.push(reverse);
}

function routeRobots(
  graph: Edge[][],
  source: number,
  sink: number,
  robots: number,
) {
  let minimum = 0;
  for (let robot = 0; robot < robots; robot++) {
    const distances = Array<number>(graph.length).fill(Infinity);
    const previous = Array<Edge | undefined>(graph.length);
    const queued = new Uint8Array(graph.length);
    const queue = [source];
    distances[source] = 0;
    queued[source] = 1;

    for (let head = 0; head < queue.length; head++) {
      const from = queue[head]!;
      queued[from] = 0;
      for (const edge of graph[from]!) {
        const distance = distances[from]! + edge.cost;
        if (edge.capacity === 0 || distance >= distances[edge.to]!) continue;
        distances[edge.to] = distance;
        previous[edge.to] = edge;
        if (!queued[edge.to]) {
          queue.push(edge.to);
          queued[edge.to] = 1;
        }
      }
    }

    if (!previous[sink])
      throw new Error("A region has no way to shelter every robot.");
    minimum += distances[sink]!;
    for (let tile = sink; tile !== source; ) {
      const edge = previous[tile]!;
      edge.capacity--;
      edge.reverse.capacity++;
      tile = edge.reverse.to;
    }
  }
  return minimum;
}

function* replay(
  graph: Edge[][],
  starts: number[],
  tileCount: number,
  minimum: number,
) {
  const occupied = new Set(starts);
  const routes = graph
    .slice(0, tileCount)
    .flatMap((edges) =>
      edges.filter((edge) => edge.cost === 1 && edge.reverse.capacity > 0),
    );
  let current = -1;

  for (let i = 0; i < minimum; i++) {
    const available = (edge: Edge) =>
      edge.reverse.capacity > 0 &&
      occupied.has(edge.reverse.to) &&
      !occupied.has(edge.to);
    const edge =
      graph[current]?.find((edge) => edge.cost === 1 && available(edge)) ??
      routes.find(available);
    if (!edge) throw new Error("The shelter plan ran out of legal moves.");

    const from = edge.reverse.to;
    edge.reverse.capacity--;
    occupied.delete(from);
    occupied.add(edge.to);
    current = edge.to;
    yield { from, to: edge.to };
  }
}

function planRegion(rows: string[]): Region {
  const width = rows[0]!.length;
  const tiles = rows.join("");
  const source = tiles.length;
  const sink = source + 1;
  const graph: Edge[][] = Array.from({ length: sink + 1 }, () => []);
  const starts: number[] = [];

  for (let tile = 0; tile < tiles.length; tile++) {
    if (tiles[tile] === "@") starts.push(tile);
  }

  for (let tile = 0; tile < tiles.length; tile++) {
    if (tiles[tile] === "#") continue;
    if (tiles[tile] === "@") connect(graph, source, tile, 1, 0);
    if (tiles[tile] === "S") connect(graph, tile, sink, 1, 0);

    const neighbors = [tile + width];
    if ((tile + 1) % width !== 0) neighbors.push(tile + 1);
    for (const neighbor of neighbors) {
      if (neighbor >= tiles.length || tiles[neighbor] === "#") continue;
      connect(graph, tile, neighbor, starts.length, 1);
      connect(graph, neighbor, tile, starts.length, 1);
    }
  }

  const minimum = routeRobots(graph, source, sink, starts.length);
  return { rows, minimum, moves: replay(graph, starts, tiles.length, minimum) };
}

export function solve(
  onRegion?: (region: Region) => void,
  input = fileContent,
) {
  let product = 1n;
  for (const block of input.trim().split(/\r?\n(?:[ \t]*\r?\n)+/)) {
    const region = planRegion(block.split(/\r?\n/));
    product *= BigInt(region.minimum);
    onRegion?.(region);
  }
  return product.toString();
}
