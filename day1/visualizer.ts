import { lines } from "./part1.js";
import { bar, ink } from "../visualization.js";

export const delay = 34;
export function* visualize() {
  const counts = new Map<string, number>();
  let leaders: string[] = [];
  let product = 1;
  const order = new Map<string, number>();
  for (const [i, value] of lines.entries()) {
    if (!order.has(value)) order.set(value, i);
    counts.set(value, (counts.get(value) ?? 0) + 1);
    leaders = [...new Set([...leaders, value])].sort((a, b) =>
      counts.get(b)! - counts.get(a)! || order.get(a)! - order.get(b)!).slice(0, 3);
    product = leaders.reduce((p, id) => p * parseInt(id), 1);
    yield [`Frequency scan   ${bar(i + 1, lines.length)}   ${i + 1}/${lines.length}`, "",
      `Read  ${ink("[" + value + "]")}  ${lines.slice(i + 1, i + 6).join("  ")}`, "",
      ...leaders.map(id => `${id.padStart(5)} | ${ink("#".repeat(Math.ceil(20 * counts.get(id)! / counts.get(leaders[0]!)!)))} ${counts.get(id)}`),
      "", `${leaders.join(" x ")} = ${product}`].join("\n");
  }
  return product;
}
