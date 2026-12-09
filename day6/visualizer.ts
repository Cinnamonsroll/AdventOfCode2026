import { distances, graph, solve } from "./part1.js";
import { ink, viewport } from "../visualization.js";

export const delay = 140;
export function* visualize() {
  const center = solve();
  if (!center) throw new Error("No center light found");
  const corners = [...graph.keys()].filter(id => graph.get(id)!.size === 2);
  const a = distances(corners[0]!);
  const adjacent = corners.slice(1).sort((x, y) => a.get(x)! - a.get(y)!);
  const b = distances(adjacent[0]!), c = distances(adjacent[1]!);
  const spanX = a.get(adjacent[0]!)!, spanY = a.get(adjacent[1]!)!;
  const { width, height } = viewport(spanX + 1, spanY + 1);
  const lights = [...graph.keys()].map(id => {
    const d = a.get(id)!;
    const x = (d - b.get(id)! + spanX) / 2;
    return { id, x: Math.floor(x * width / (spanX + 1)),
      y: Math.floor((d - x) * height / (spanY + 1)), hops: [d, b.get(id)!, c.get(id)!] };
  });
  const radius = a.get(center)!;
  for (let hop = 0; hop <= radius; hop++) {
    const map = Array.from({ length: height }, () => Array<number>(width).fill(0));
    for (const light of lights) {
      const row = map[light.y]!;
      for (const [i, d] of light.hops.entries()) {
        if (d === hop) row[light.x] = row[light.x]! | (1 << i);
      }
      if (hop === radius && light.id === center) row[light.x] = 15;
    }
    const symbols = [".", ink("A", "96"), ink("B", "93"), "+", ink("C", "95"), "+", "+", "+"]; 
    yield [`Light network   |   wave distance ${hop}/${radius}`,
      `A ${corners[0]}   B ${adjacent[0]}   C ${adjacent[1]}   + overlapping waves`, "",
      ...map.map(row => row.map(mask => mask >= 15 ? ink("@", "1;92") : symbols[mask]).join("")),
      "", hop === radius ? `@ center light ${center}` : "Expanding one connection per step"].join("\n");
  }
  return center;
}
