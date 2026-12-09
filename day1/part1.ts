import * as fs from "node:fs";
const folder = "day1";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
export const lines = fileContent.trim().split(/\s+/) as string[];

export function solve() {
  const frequencyMap = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] as string;
    frequencyMap.set(line, (frequencyMap.get(line) ?? 0) + 1);
  }

  return [...frequencyMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .reduce((acc, [value]) => acc * parseInt(value), 1);
}
