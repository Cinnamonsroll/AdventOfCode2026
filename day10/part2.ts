import * as fs from "node:fs";

const folder = "day10";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const directions = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0],
] as const;
type Area = {
  offset: number;
  starts: number[];
  shelters: number[];
  moves: number[][];
  incoming: number[][][];
};

function findAreas(rows: string[]) {
  const width = rows[0]!.length;
  const tiles = rows.join("");
  const neighbors = [...tiles].map((tile, index) =>
    directions.map(([dy, dx]) => {
      const y = Math.floor(index / width) + dy;
      const x = (index % width) + dx;
      if (tile === "#" || x < 0 || x >= width || y < 0 || y >= rows.length)
        return index;
      const next = y * width + x;
      return tiles[next] === "#" ? index : next;
    }),
  );
  const visited = new Set<number>();
  const areas: Area[] = [];
  let offset = 0;

  for (let tile = 0; tile < tiles.length; tile++) {
    if (tiles[tile] !== "@" || visited.has(tile)) continue;
    const cells = [tile];
    visited.add(tile);
    for (const cell of cells) {
      for (const next of neighbors[cell]!) {
        if (visited.has(next)) continue;
        visited.add(next);
        cells.push(next);
      }
    }

    cells.sort((a, b) => a - b);
    const local = new Map(cells.map((cell, index) => [cell, index]));
    const starts: number[] = [];
    const shelters: number[] = [];
    const incoming: number[][][] = cells.map(() => directions.map(() => []));
    const moves = cells.map((cell, index) => {
      if (tiles[cell] === "@") starts.push(index);
      if (tiles[cell] === "S") shelters.push(index);
      return neighbors[cell]!.map((next, direction) => {
        const destination = local.get(next)!;
        incoming[destination]![direction]!.push(index);
        return destination;
      });
    });
    if (starts.length > shelters.length)
      throw new Error("An area has too few shelters.");
    areas.push({ offset, starts, shelters, moves, incoming });
    offset += starts.length;
  }
  return areas;
}

function broadcast(areas: Area[], state: number[], direction: number) {
  const next = [...state];
  for (const { offset, starts, moves } of areas) {
    if (starts.length === 1) {
      next[offset] = moves[state[offset]!]![direction]!;
      continue;
    }

    const robots = state.slice(offset, offset + starts.length);
    const occupied = new Set(robots);
    if (direction >= 2) robots.reverse();
    for (const robot of robots) {
      const destination = moves[robot]![direction]!;
      if (occupied.has(destination)) continue;
      occupied.delete(robot);
      occupied.add(destination);
    }
    const positions = [...occupied].sort((a, b) => a - b);
    next.splice(offset, positions.length, ...positions);
  }
  return next;
}

function distancesToShelters(areas: Area[]) {
  const strides: number[] = [];
  let size = 1;
  for (const area of areas) {
    strides.push(size);
    size *= area.moves.length;
  }
  const distances = new Int32Array(size).fill(-1);
  const queue = new Int32Array(size);
  let tail = 0;

  function addGoals(index: number, key: number) {
    if (index === areas.length) {
      distances[key] = 0;
      queue[tail++] = key;
      return;
    }
    for (const shelter of areas[index]!.shelters) {
      addGoals(index + 1, key + shelter * strides[index]!);
    }
  }
  addGoals(0, 0);

  const positions = new Array<number>(areas.length);
  function addPredecessors(
    index: number,
    key: number,
    direction: number,
    distance: number,
  ) {
    if (index === areas.length) {
      if (distances[key] === -1) {
        distances[key] = distance;
        queue[tail++] = key;
      }
      return;
    }
    for (const previous of areas[index]!.incoming[positions[index]!]![
      direction
    ]!) {
      addPredecessors(
        index + 1,
        key + previous * strides[index]!,
        direction,
        distance,
      );
    }
  }

  for (let head = 0; head < tail; head++) {
    const key = queue[head]!;
    for (const [index, area] of areas.entries()) {
      positions[index] = Math.floor(key / strides[index]!) % area.moves.length;
    }
    for (let direction = 0; direction < directions.length; direction++) {
      addPredecessors(0, 0, direction, distances[key]! + 1);
    }
  }
  return distances;
}

function lowerBoundFor(areas: Area[]) {
  const estimates: ((state: number[]) => number)[] = [];
  const isolated = areas.filter((area) => area.starts.length === 1);
  for (const area of areas) {
    const distances = distancesToShelters([area]);
    estimates.push((state) => {
      let bound = 0;
      for (let i = 0; i < area.starts.length; i++) {
        bound = Math.max(bound, distances[state[area.offset + i]!]!);
      }
      return bound;
    });
  }
  for (const [index, first] of isolated.entries()) {
    for (const second of isolated.slice(index + 1)) {
      const distances = distancesToShelters([first, second]);
      estimates.push((state) => {
        const key =
          state[first.offset]! + state[second.offset]! * first.moves.length;
        return distances[key]!;
      });
    }
  }

  return (state: number[]) => {
    let bound = 0;
    for (const estimate of estimates) {
      const distance = estimate(state);
      if (distance === -1) return Infinity;
      bound = Math.max(bound, distance);
    }
    return bound;
  };
}

function minimumBroadcasts(rows: string[]) {
  const areas = findAreas(rows);
  const start = areas.flatMap((area) => area.starts);
  const lowerBound = lowerBoundFor(areas);
  const initialEstimate = lowerBound(start);
  type Entry = { state: number[]; key: string; steps: number };
  const queue: Entry[][] = [];
  const startKey = start.join(",");
  const visited = new Map([[startKey, 0]]);
  if (Number.isFinite(initialEstimate)) {
    queue[initialEstimate] = [{ state: start, key: startKey, steps: 0 }];
  }

  for (let score = initialEstimate; score < queue.length; score++) {
    const bucket = queue[score];
    if (!bucket) continue;
    while (bucket.length) {
      const { state, key, steps } = bucket.pop()!;
      if (visited.get(key) !== steps) continue;
      if (steps === score) return steps;

      for (let direction = 0; direction < directions.length; direction++) {
        const next = broadcast(areas, state, direction);
        const nextKey = next.join(",");
        const nextSteps = steps + 1;
        if ((visited.get(nextKey) ?? Infinity) <= nextSteps) continue;
        const nextScore = nextSteps + lowerBound(next);
        if (!Number.isFinite(nextScore)) continue;
        visited.set(nextKey, nextSteps);
        (queue[nextScore] ??= []).push({
          state: next,
          key: nextKey,
          steps: nextSteps,
        });
      }
    }
  }
  throw new Error("No broadcast sequence shelters every robot.");
}

export function solve(
  onRegion?: (minimum: number) => void,
  input = fileContent,
) {
  let product = 1n;
  for (const block of input.trim().split(/\r?\n(?:[ \t]*\r?\n)+/)) {
    const minimum = minimumBroadcasts(block.split(/\r?\n/));
    product *= BigInt(minimum);
    onRegion?.(minimum);
  }
  return product.toString();
}
