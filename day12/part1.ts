import * as fs from "node:fs";

const folder = "day12";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");

export function parseRooms(input: string): Map<string, Room> {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim());
  const rooms = new Map<string, Room>();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (!line.startsWith("Room")) continue;
    const name = line.split('"')[1]!;
    const picks: string[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j]!;
      if (l.startsWith("Room")) break;
      if (l === "") continue;
      picks.push(l);
      if (picks.length === 2 * picks[0]!.length) break;
    }
    const side = picks[0]!.length;
    const names = picks.slice(0, side).join("");
    const maze = new Uint8Array(side * side);
    for (let r = 0; r < side; r++) {
      for (let c = 0; c < side; c++)
        maze[r * side + c] = picks[side + r]![c] === "#" ? 1 : 0;
    }
    rooms.set(name, { name, side, names, maze });
  }
  return rooms;
}

export type Port = { side: number; pos: number };
export type Component = { ports: Port[]; dist: number[][] };
export type Fitting = Component[];
export type Room = {
  name: string;
  side: number;
  names: string;
  maze: Uint8Array;
};

export function leafFitting(room: Room): Fitting {
  const s = room.side;
  const maze = room.maze;
  const mid = (s - 1) / 2;
  const door = [mid, mid * s + (s - 1), (s - 1) * s + mid, mid * s];
  const dists = door.map(() => new Int32Array(s * s).fill(-1));
  for (let d = 0; d < 4; d++) {
    const dist = dists[d]!;
    const queue = new Int32Array(s * s);
    let head = 0,
      tail = 0;
    dist[door[d]!] = 0;
    queue[tail++] = door[d]!;
    while (head < tail) {
      const cur = queue[head++]!;
      const next = dist[cur]! + 1;
      const r = (cur / s) | 0,
        c = cur % s;
      if (r > 0 && maze[cur - s] === 0 && dist[cur - s] === -1) {
        dist[cur - s] = next;
        queue[tail++] = cur - s;
      }
      if (r < s - 1 && maze[cur + s] === 0 && dist[cur + s] === -1) {
        dist[cur + s] = next;
        queue[tail++] = cur + s;
      }
      if (c > 0 && maze[cur - 1] === 0 && dist[cur - 1] === -1) {
        dist[cur - 1] = next;
        queue[tail++] = cur - 1;
      }
      if (c < s - 1 && maze[cur + 1] === 0 && dist[cur + 1] === -1) {
        dist[cur + 1] = next;
        queue[tail++] = cur + 1;
      }
    }
  }
  const inComp = [false, false, false, false];
  const fitting: Fitting = [];
  for (let d = 0; d < 4; d++) {
    if (inComp[d]) continue;
    const doors = [d];
    inComp[d] = true;
    for (let e = 0; e < 4; e++) {
      if (!inComp[e] && dists[d]![door[e]!]! >= 0) {
        doors.push(e);
        inComp[e] = true;
      }
    }
    if (doors.length < 2) continue;
    const ports = doors.map((side) => ({ side, pos: 0 }));
    const dist = doors.map((a, i) =>
      doors.map((b, j) => (a === b ? 0 : dists[a]![door[b]!]!)),
    );
    fitting.push({ ports, dist });
  }
  return fitting;
}

export function blockFitting(
  root: string,
  rooms: Map<string, Room>,
  k: number,
  cache: Map<string, Fitting>,
): Fitting {
  const key = `${root}|${k}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const grid = rooms.get(root)!.names;
  const size = rooms.get(grid[0]!)!.side;
  const edgeLen = Math.pow(size, k);

  const subs: Fitting[] = [];
  for (const name of grid) {
    subs.push(
      k === 0
        ? leafFitting(rooms.get(name)!)
        : blockFitting(name, rooms, k - 1, cache),
    );
  }

  type Node = { cell: number; side: number; pos: number };
  const nodes: Node[] = [];
  const idOf = new Map<number, number>();
  const adj: { to: number; d: number }[][] = [];
  const node = (
    cell: number,
    port: number,
    side: number,
    pos: number,
  ): number => {
    const key = cell * 1024 + port * 4 + side;
    const hit = idOf.get(key);
    if (hit !== undefined) return hit;
    const id = nodes.length;
    nodes.push({ cell, side, pos });
    idOf.set(key, id);
    adj.push([]);
    return id;
  };
  const link = (a: number, b: number, d: number) => {
    adj[a]!.push({ to: b, d });
    adj[b]!.push({ to: a, d });
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = r * size + c;
      const fit = subs[cell]!;
      for (let pi = 0; pi < fit.length; pi++) {
        const comp = fit[pi]!;
        for (let a = 0; a < comp.ports.length; a++) {
          for (let b = 0; b < comp.ports.length; b++) {
            if (a !== b) {
              link(
                node(cell, pi, comp.ports[a]!.side, comp.ports[a]!.pos),
                node(cell, pi, comp.ports[b]!.side, comp.ports[b]!.pos),
                comp.dist[a]![b]!,
              );
            }
          }
        }
      }
      if (c + 1 < size) {
        const other = subs[cell + 1]!;
        for (let pa = 0; pa < fit.length; pa++) {
          for (const p of fit[pa]!.ports) {
            if (p.side !== 1) continue;
            for (let pb = 0; pb < other.length; pb++) {
              for (const q of other[pb]!.ports) {
                if (q.side === 3 && q.pos === p.pos) {
                  link(
                    node(cell, pa, 1, p.pos),
                    node(cell + 1, pb, 3, q.pos),
                    1,
                  );
                }
              }
            }
          }
        }
      }
      if (r + 1 < size) {
        const other = subs[cell + size]!;
        for (let pa = 0; pa < fit.length; pa++) {
          for (const p of fit[pa]!.ports) {
            if (p.side !== 2) continue;
            for (let pb = 0; pb < other.length; pb++) {
              for (const q of other[pb]!.ports) {
                if (q.side === 0 && q.pos === p.pos) {
                  link(
                    node(cell, pa, 2, p.pos),
                    node(cell + size, pb, 0, q.pos),
                    1,
                  );
                }
              }
            }
          }
        }
      }
    }
  }

  const compOf = new Int32Array(nodes.length).fill(-1);
  let compCount = 0;
  for (let start = 0; start < nodes.length; start++) {
    if (compOf[start] !== -1) continue;
    const stack = [start];
    compOf[start] = compCount;
    while (stack.length) {
      const cur = stack.pop()!;
      for (const { to } of adj[cur]!) {
        if (compOf[to] === -1) {
          compOf[to] = compCount;
          stack.push(to);
        }
      }
    }
    compCount++;
  }
  const byComp: number[][] = Array.from({ length: compCount }, () => []);
  for (let i = 0; i < nodes.length; i++) byComp[compOf[i]!]!.push(i);

  const onWall = (n: Node): boolean => {
    const r = ~~(n.cell / size),
      c = n.cell % size;
    return (
      (n.side === 3 && c === 0) ||
      (n.side === 1 && c === size - 1) ||
      (n.side === 0 && r === 0) ||
      (n.side === 2 && r === size - 1)
    );
  };

  const fitting: Fitting = [];
  const parentPos = (n: Node): number => {
    const r = ~~(n.cell / size),
      c = n.cell % size;
    return n.side === 3 || n.side === 1
      ? r * edgeLen + n.pos
      : c * edgeLen + n.pos;
  };
  for (const list of byComp) {
    const boundary = list.filter((id) => onWall(nodes[id]!));
    if (boundary.length < 2) continue;
    const dist = boundary.map((src) => {
      const best = new Map<number, number>();
      const heap: [number, number][] = [[0, src]];
      best.set(src, 0);
      while (heap.length) {
        heap.sort((x, y) => x[0] - y[0]);
        const [dd, cur] = heap.shift()!;
        if (dd !== best.get(cur)) continue;
        for (const { to, d: w } of adj[cur]!) {
          const nd = dd + w;
          if (nd < (best.get(to) ?? Infinity)) {
            best.set(to, nd);
            heap.push([nd, to]);
          }
        }
      }
      return boundary.map((b) => best.get(b) ?? Infinity);
    });
    fitting.push({
      ports: boundary.map((id) => ({
        side: nodes[id]!.side,
        pos: parentPos(nodes[id]!),
      })),
      dist,
    });
  }
  cache.set(key, fitting);
  return fitting;
}

function westEast(fit: Fitting): number {
  let best = Infinity;
  for (const comp of fit) {
    for (let a = 0; a < comp.ports.length; a++) {
      for (let b = 0; b < comp.ports.length; b++) {
        if (
          comp.ports[a]!.side === 3 &&
          comp.ports[b]!.side === 1 &&
          comp.dist[a]![b]! < best
        ) {
          best = comp.dist[a]![b]!;
        }
      }
    }
  }
  return best;
}

export type Level = {
  level: number;
  rooms: number;
  walls: number;
  ports: Port[];
  distance: number;
  perRoom: number;
};

export function solve(onLevel?: (level: Level) => void, input = fileContent) {
  const rooms = parseRooms(input);
  const size = rooms.get("T")!.side;
  const cache = new Map<string, Fitting>();

  let distance = Infinity;
  for (let k = 0; k <= 8; k++) {
    const fit = blockFitting("T", rooms, k, cache);
    distance = westEast(fit);
    const roomsPerSide = Math.pow(size, k + 1);
    onLevel?.({
      level: k,
      rooms: roomsPerSide,
      walls: roomsPerSide * size,
      ports: fit.flatMap((comp) => comp.ports),
      distance,
      perRoom: distance / roomsPerSide,
    });
  }
  return distance;
}
