import * as fs from "node:fs";
const folder = "day3";
const inputFile = `${folder}/input.txt`;
const fileContent = fs.readFileSync(inputFile, "utf-8");
const grid = fileContent.trim().split(/\s+/) as string[];

const height = grid.length;
const width = grid[0]!.length;
const filled = new Uint8Array(height * width);
const rows: number[][] = Array.from({ length: height }, () => []);

for (let r = 0; r < height; r++) {
  const row = grid[r]!;
  const offset = r * width;
  const positions = rows[r]!;

  for (let c = 0; c < width; c++) {
    if (row.charCodeAt(c) === 35) {
      filled[offset + c] = 1;
      positions.push(c);
    }
  }
}

export function solve() {
  let squares = 0;

  for (let r = 0; r < height; r++) {
    const top = rows[r]!;

    for (let i = 0; i < top.length; i++) {
      const ac = top[i]!;
      const reach = width - 1 - ac;
      const maxDr = Math.min(reach, height - 1 - r);

      for (let dr = 1; dr <= maxDr; dr++) {
        const bottom = rows[r + dr]!;
        const c1 = ac + dr;

        for (let j = 0; j < bottom.length; j++) {
          const bc = bottom[j]!;
          const dc = bc - ac;

          if (dc < 0 || dc > r || dr + dc > reach) continue;

          if (
            filled[(r - dc) * width + c1] &&
            filled[(r + dr - dc) * width + c1 + dc]
          ) {
            squares++;
          }
        }
      }
    }
  }

  return squares;
}