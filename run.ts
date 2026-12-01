import { spawnSync } from "node:child_process";

const [day, part] = process.argv.slice(2);

if (!day || !part) {
  console.error("Usage: npm run day -- <day> <part>");
  process.exit(1);
}

const result = spawnSync(
  "tsx",
  [`day${day}/part${part}.ts`],
  { stdio: "inherit", shell: true }
);

process.exit(result.status ?? 1);