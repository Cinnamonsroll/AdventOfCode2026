import { performance } from "node:perf_hooks";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);

let day: string | undefined;
let part: string | undefined;
let iterations = 1;

for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case "--day":
      day = args[++i];
      break;
    case "--part":
      part = args[++i];
      break;
    case "--iterations":
      iterations = Number(args[++i]);
      break;
    default:
      if (!day) day = args[i];
      else if (!part) part = args[i];
      else {
        console.error(`Unknown argument: ${args[i]}`);
        process.exit(1);
      }
  }
}

if (!day || !part || !Number.isInteger(iterations) || iterations < 1) {
  console.error("Usage:");
  console.error("  npm run time -- <day> <part> [--iterations <count>]");
  console.error(
    "  npm run time -- --day <day> --part <part> [--iterations <count>]",
  );
  process.exit(1);
}

const file = resolve(`day${day}/part${part}.ts`);

try {
  const { solve } = (await import(pathToFileURL(file).href)) as {
    solve: () => unknown | Promise<unknown>;
  };

  for (let i = 0; i < 1000; i++) {
    await solve();
  }

  let totalTime = 0;
  let result: unknown;

  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    result = await solve();
    totalTime += performance.now() - start;
  }

  const average = totalTime / iterations;

  console.log(`Result: ${result}`);
  console.log(`Day ${day} - Part ${part}`);
  console.log(`Total time: ${totalTime.toFixed(3)}ms`);

  if (iterations > 1) {
    console.log(`Iterations: ${iterations}`);
    console.log(`Average time: ${average.toFixed(3)}ms`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
