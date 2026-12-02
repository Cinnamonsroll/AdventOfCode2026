import * as fs from "node:fs";
const folder = "day2";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const instructions = fileContent.trim();

export function solve() {
  const path = "roygbv";
  let distance = 0;
  let position = 0;
  for (let i = 0; i < instructions.length; i++) {
    const target = path.indexOf(instructions[i]!);
    distance += ((target - position + 5) % 6) + 1;
    position = target;
  }
  return distance;
}
