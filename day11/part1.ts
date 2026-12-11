import * as fs from "node:fs";

const folder = "day11";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");

type Instruction = {
  value: number;
  negate: boolean;
  operator: "<" | ">" | undefined;
  bound: number | undefined;
};

export type Step = {
  program: readonly string[];
  index: number;
  acc: number;
  taken: boolean | undefined;
};

function parse(lines: string[]): Instruction[] {
  return lines.map((line) => {
    const words = line.trim().split(" ");
    const negate = words[2] !== "acc";
    return {
      value: Number(words[negate ? 2 : 4]!),
      negate,
      operator: words[7] as Instruction["operator"],
      bound: words[8] === undefined ? undefined : Number(words[8]!),
    };
  });
}

export function solve(
  onStep?: (step: Step) => void,
  input = fileContent,
  start = 2026,
) {
  const program = input.trim().split("\n").map((line) => line.trim());
  const instructions = parse(program);
  let acc = start;

  for (const [
    index,
    { value, negate, operator, bound },
  ] of instructions.entries()) {
    const taken =
      operator === undefined
        ? undefined
        : operator === "<"
          ? acc < bound!
          : acc > bound!;
    if (taken !== false) acc = negate ? value - acc : acc + value;
    onStep?.({ program, index, acc, taken });
  }
  return acc;
}
