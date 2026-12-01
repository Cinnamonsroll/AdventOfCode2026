import * as fs from "fs";

const folder = "day1"

const inputFile = `${folder}/input.txt`;

const fileContent = fs.readFileSync(inputFile, "utf-8");
const lines = fileContent.trim().split(/\s+/g) as string[];

const frequencyMap: Record<string, number> = {};

for (let i = 0; i < lines.length; i++) {
  const line = lines[i] as keyof typeof frequencyMap;
  if (line in frequencyMap) frequencyMap[line]!++;
  else frequencyMap[line] = 0;
}

console.log(
  Object.entries(frequencyMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .reduce((acc, item) => acc * parseInt(item[0]), 1)
);
