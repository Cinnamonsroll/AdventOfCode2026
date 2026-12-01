
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [day, part] = process.argv.slice(2);

if (!day || !part) {
  console.error("Usage: npm run day -- <day> <part>");
  process.exit(1);
}

const file = resolve(`day${day}/part${part}.ts`);

try {
  const { solve } = (await import(pathToFileURL(file).href)) as {
    solve: () => unknown | Promise<unknown>;
  };

  const result = await solve();
  console.log(result);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
