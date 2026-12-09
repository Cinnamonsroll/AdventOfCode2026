import * as fs from "node:fs";
const folder = "day2";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
export const instructions = fileContent.trim();

export const path = "roygbv";

export function steps(position: number, target: number) {
  return ((target - position + path.length - 1) % path.length) + 1;
}

export function solve() {
  let distance = 0;
  let position = 0;
  for (let i = 0; i < instructions.length; i++) {
    const target = path.indexOf(instructions[i]!);
    distance += steps(position, target);
    position = target;
  }
  return distance;
}
