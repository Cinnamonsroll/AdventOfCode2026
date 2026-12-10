import { existsSync } from "node:fs";
import { setTimeout } from "node:timers/promises";
import { ink } from "./visualization.js";

const [day, flag, rate, ...extra] = process.argv.slice(2);
const speed = flag ? Number(rate) : 1;
if (!day || !/^[1-9]\d*$/.test(day) || (flag && flag !== "--speed") ||
    !Number.isFinite(speed) || speed <= 0 || extra.length) {
  console.error("Usage: npm run visualize -- <day> [--speed <multiplier>]");
  process.exit(1);
}

const file = new URL(`./day${day}/visualizer.ts`, import.meta.url);
if (!existsSync(file)) {
  console.error(`No visualizer for day ${day}.`);
  process.exit(1);
}

const { visualize, delay = 80, fullFrame = false } = await import(file.href);
const frames: Generator<string, string | number> = visualize();
const out = process.stdout;
if (out.isTTY) {
  out.write("\x1b[2J\x1b[H\x1b[?25l");
  process.on("exit", () => out.write("\x1b[?25h"));
  process.once("SIGINT", () => process.exit(130));
}
let frame = frames.next();
while (!frame.done) {
  const header = ink(`ADVENT OF CODE  /  DAY ${day}  /  PART 1`, "1;92");
  const content = header + "\n\n" + frame.value;
  const lines = content.split("\n");
  const fits = !fullFrame || (lines.length <= out.rows - 2 &&
    lines.every(line => line.replace(/\x1b\[[\d;]*m/g, "").length < out.columns));
  
  const screen = out.isTTY && fits
    ? "\x1b[H" + lines.slice(0, Math.max(1, out.rows - 2)).map(line => {
        let width = 0, clipped = "";
        for (const token of line.match(/\x1b\[[\d;]*m|[^\x1b]/g) ?? []) {
          if (token.length === 1 && ++width >= out.columns) break;
          clipped += token;
        }
        return clipped + "\x1b[0m\x1b[K";
      }).join("\n") + "\x1b[J\n"
    : content + "\n\n";
  if (!out.write(screen)) await new Promise<void>(resolve => out.once("drain", resolve));
  frame = frames.next();
  if (out.isTTY && !frame.done) await setTimeout(delay / speed);
}
console.log(`Answer: ${frame.value}`);
