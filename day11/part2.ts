import * as fs from "node:fs";

const folder = "day11";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");

type Instruction = {
  value: bigint;
  negate: boolean;
  operator: "<" | ">" | undefined;
  bound: bigint | undefined;
};

export type Interval = { lo: bigint | null; hi: bigint | null };

function parse(program: string[]): Instruction[] {
  return program.map((line) => {
    const words = line.trim().split(" ");
    const negate = words[2] !== "acc";
    return {
      value: BigInt(words[negate ? 2 : 4]!),
      negate,
      operator: words[7] as Instruction["operator"],
      bound: words[8] === undefined ? undefined : BigInt(words[8]!),
    };
  });
}

function shifted(stretches: Interval[], offset: bigint): Interval[] {
  return stretches.map(({ lo, hi }) => ({
    lo: lo === null ? null : lo + offset,
    hi: hi === null ? null : hi + offset,
  }));
}

function reflected(stretches: Interval[], center: bigint): Interval[] {
  return stretches
    .map(({ lo, hi }) => ({
      lo: hi === null ? null : center - hi,
      hi: lo === null ? null : center - lo,
    }))
    .reverse();
}

function clippedAbove(stretches: Interval[], top: bigint): Interval[] {
  return stretches.flatMap(({ lo, hi }) => {
    const ceiling = hi === null || hi > top ? top : hi;
    return lo === null || lo <= ceiling ? [{ lo, hi: ceiling }] : [];
  });
}

function clippedBelow(stretches: Interval[], bottom: bigint): Interval[] {
  return stretches.flatMap(({ lo, hi }) => {
    const floor = lo === null || lo < bottom ? bottom : lo;
    return hi === null || floor <= hi ? [{ lo: floor, hi }] : [];
  });
}

function joined(stretches: Interval[]): Interval[] {
  const ordered = [...stretches].sort((a, b) => {
    if (a.lo === null) return b.lo === null ? 0 : -1;
    if (b.lo === null) return 1;
    return a.lo < b.lo ? -1 : a.lo > b.lo ? 1 : 0;
  });
  const merged: Interval[] = [];
  for (const next of ordered) {
    const last = merged.at(-1);
    if (last === undefined) merged.push({ ...next });
    else if (last.hi === null) continue;
    else if (next.lo !== null && next.lo > last.hi + 1n)
      merged.push({ ...next });
    else if (next.hi === null || next.hi > last.hi) last.hi = next.hi;
  }
  return merged;
}

export function solve(
  onStretch?: (preimage: Interval[], index: number) => void,
  input = fileContent,
) {
  const instructions = parse(input.trim().split("\n"));
  let preimage: Interval[] = [{ lo: 2026n, hi: 2026n }];

  for (let index = instructions.length - 1; index >= 0; index--) {
    const { value, negate, operator, bound } = instructions[index]!;
    const moved = negate
      ? reflected(preimage, value)
      : shifted(preimage, -value);
    preimage =
      operator === undefined
        ? moved
        : operator === "<"
          ? joined([
              ...clippedAbove(moved, bound! - 1n),
              ...clippedBelow(preimage, bound!),
            ])
          : joined([
              ...clippedBelow(moved, bound! + 1n),
              ...clippedAbove(preimage, bound!),
            ]);
    onStretch?.(preimage, index);
  }

  let count = 0n;
  for (const { lo, hi } of preimage) {
    count += hi! - lo! + 1n;
  }
  return count.toString();
}
