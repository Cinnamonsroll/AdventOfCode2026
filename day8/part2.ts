import * as fs from "node:fs";
const folder = "day8";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const seed = fileContent.match(/seed\D*?([a-z]+)/i)![1]!;
const start = Number(fileContent.match(/start\D*?(\d+)/i)![1]);
const length = Number(fileContent.match(/length\D*?(\d+)/i)![1]);
const offset = 100000000000000;

function letterAt(index: number): string {
  let p = index;
  while (p >= seed.length) {
    let n = Math.max(
      1,
      Math.floor((Math.sqrt(8 * (p - seed.length) + 1) - 1) / 2),
    );
    while (seed.length + (n * (n + 1)) / 2 <= p) n++;
    while (n > 1 && seed.length + ((n - 1) * n) / 2 > p) n--;
    const before = seed.length + ((n - 1) * n) / 2;
    const j = p - before;
    p = 2 * n - 2 - j;
  }
  return seed[p]!;
}

export function solve() {
  let password = "";
  for (let i = 0; i < length; i++) {
    password += letterAt(start + offset - 1 + i);
  }
  return password;
}