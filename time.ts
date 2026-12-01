import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";

const [day, part] = process.argv.slice(2);

if (!day || !part) {
  console.error("Usage: npm run time -- <day> <part>");
  process.exit(1);
}

const file = `day${day}/part${part}.ts`;

console.log(`Running ${file}...\n`);

const start = performance.now();

const result = spawnSync(
  "npx",
  ["tsx", file],
  { stdio: "inherit", shell: true }
);

const end = performance.now();
const elapsed = end - start;

console.log(`\n------------------------------`);
console.log(`Day ${day} - Part ${part}`);
console.log(`Execution time: ${elapsed.toFixed(3)}ms`);
console.log(`------------------------------`);

process.exit(result.status ?? 1);