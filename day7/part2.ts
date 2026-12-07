import * as fs from "node:fs";
const folder = "day7";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const lines = fileContent.trim().split(/\r?\n/) as string[];

type Frac = [bigint, bigint];
type Equation = { terms: Map<string, bigint>; c: [bigint, bigint] };

function gcd(a: bigint, b: bigint): bigint {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b) [a, b] = [b, a % b];
  return a;
}
function frac(n: bigint, d = 1n): Frac {
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1n;
  return [n / g, d / g];
}
const add = (a: Frac, b: Frac) => frac(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Frac, b: Frac) => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Frac, b: Frac) => frac(a[0] * b[0], a[1] * b[1]);
const div = (a: Frac, b: Frac) => frac(a[0] * b[1], a[1] * b[0]);
const isZero = (a: Frac) => a[0] === 0n;

const equations: Equation[] = [];
const byLocation = new Map<string, number[]>();

function addEquation(terms: [string, bigint][], c: [bigint, bigint]) {
  const merged = new Map<string, bigint>();
  for (const [name, coef] of terms) {
    merged.set(name, (merged.get(name) ?? 0n) + coef);
  }
  for (const [name, coef] of merged) if (coef === 0n) merged.delete(name);
  const index = equations.length;
  equations.push({ terms: merged, c });
  for (const name of merged.keys()) {
    if (!byLocation.has(name)) byLocation.set(name, []);
    byLocation.get(name)!.push(index);
  }
}

for (const line of lines) {
  const at = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/);
  if (at) {
    addEquation([[at[1]!, 1n]], [-BigInt(at[2]!), -BigInt(at[3]!)]);
    continue;
  }
  const offset = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/);
  if (offset) {
    addEquation(
      [
        [offset[1]!, 1n],
        [offset[4]!, -1n],
      ],
      [-BigInt(offset[2]!), -BigInt(offset[3]!)],
    );
    continue;
  }
  const between = line.match(/^(\w+) is between (\w+) and (\w+)$/);
  if (between) {
    addEquation(
      [
        [between[1]!, 2n],
        [between[2]!, -1n],
        [between[3]!, -1n],
      ],
      [0n, 0n],
    );
  }
}

const values = new Map<string, [Frac, Frac]>();

function propagate() {
  const queue = equations.map((_, i) => i);
  while (queue.length > 0) {
    const equation = equations[queue.pop()!]!;
    let unknown = "";
    let count = 0;
    for (const name of equation.terms.keys()) {
      if (values.has(name)) continue;
      unknown = name;
      count++;
    }
    if (count !== 1) continue;

    let sx = frac(equation.c[0]);
    let sy = frac(equation.c[1]);
    for (const [name, coef] of equation.terms) {
      if (name === unknown) continue;
      const [vx, vy] = values.get(name)!;
      sx = add(sx, mul(frac(coef), vx));
      sy = add(sy, mul(frac(coef), vy));
    }
    const coef = frac(equation.terms.get(unknown)!);
    values.set(unknown, [
      div(sub(frac(0n), sx), coef),
      div(sub(frac(0n), sy), coef),
    ]);
    queue.push(...byLocation.get(unknown)!);
  }
}

function eliminate(target: string): [Frac, Frac] | undefined {
  if (!byLocation.has(target)) return undefined;

  const vars = [target];
  const index = new Map<string, number>([[target, 0]]);
  const used = new Set<number>();
  for (let i = 0; i < vars.length; i++) {
    for (const e of byLocation.get(vars[i]!)!) {
      if (used.has(e)) continue;
      used.add(e);
      for (const name of equations[e]!.terms.keys()) {
        if (values.has(name) || index.has(name)) continue;
        index.set(name, vars.length);
        vars.push(name);
      }
    }
  }

  const n = vars.length;
  const rows: Frac[][] = [];
  for (const e of used) {
    const equation = equations[e]!;
    const row: Frac[] = Array.from({ length: n + 2 }, () => frac(0n));
    let sx = frac(equation.c[0]);
    let sy = frac(equation.c[1]);
    for (const [name, coef] of equation.terms) {
      if (index.has(name)) {
        row[index.get(name)!] = frac(coef);
      } else {
        const [vx, vy] = values.get(name)!;
        sx = add(sx, mul(frac(coef), vx));
        sy = add(sy, mul(frac(coef), vy));
      }
    }
    row[n] = sub(frac(0n), sx);
    row[n + 1] = sub(frac(0n), sy);
    rows.push(row);
  }

  let r = 0;
  for (let col = 0; col < n && r < rows.length; col++) {
    let pivot = r;
    while (pivot < rows.length && isZero(rows[pivot]![col]!)) pivot++;
    if (pivot === rows.length) continue;
    [rows[r], rows[pivot]] = [rows[pivot]!, rows[r]!];

    const scale = rows[r]![col]!;
    rows[r] = rows[r]!.map((value) => div(value, scale));
    for (let other = 0; other < rows.length; other++) {
      if (other === r || isZero(rows[other]![col]!)) continue;
      const factor = rows[other]![col]!;
      rows[other] = rows[other]!.map((value, k) =>
        sub(value, mul(factor, rows[r]![k]!)),
      );
    }
    r++;
  }

  for (const row of rows) {
    if (isZero(row[0]!)) continue;
    let alone = true;
    for (let k = 1; k < n; k++) if (!isZero(row[k]!)) alone = false;
    if (alone) return [row[n]!, row[n + 1]!];
  }
  return undefined;
}

function show(value: Frac) {
  return value[1] === 1n ? `${value[0]}` : `${value[0]}/${value[1]}`;
}

export function solve() {
  propagate();
  const position = values.get("X") ?? eliminate("X");
  if (!position) return "X is not uniquely determined";
  return `${show(position[0])},${show(position[1])}`;
}
