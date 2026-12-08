import * as fs from "node:fs";
const folder = "day8";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const seed = fileContent.match(/seed\D*?([a-z]+)/i)![1]!;
const start = Number(fileContent.match(/start\D*?(\d+)/i)![1]);
const length = Number(fileContent.match(/length\D*?(\d+)/i)![1]);

function step(value: string, n: number): string {
  const copied = value.slice(n - 1, n - 1 + n);
  return value + [...copied].reverse().join("");
}

export function solve() {
  const needed = start - 1 + length;
  let current = seed;

  for (let n = 1; current.length < needed; n++) {
    current = step(current, n);
  }

  return current.slice(start - 1, start - 1 + length);
}