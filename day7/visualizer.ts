import { locate, rules } from "./part1.js";
import { ink } from "../visualization.js";

export function* visualize() {
  const done = new Set<string>();
  const stack = ["SHOVEL"];
  while (stack.length) {
    const name = stack[stack.length - 1]!;
    const rule = rules.get(name);
    const deps = !rule ? [] : rule.kind === "offset" ? [rule.from] : [rule.a, rule.b];
    const missing = deps.find(dep => !done.has(dep));
    if (missing) {
      stack.push(missing);
      continue;
    }
    const point = locate(name).join(",");
    const action = !rule ? "given position" : rule.kind === "offset" ? `offset ${rule.dx},${rule.dy}` : "midpoint";
    done.add(name);
    yield ["Coordinate search   |   resolved " + done.size, "",
      "Following  " + (stack.length > 5 ? "... > " : "") + stack.slice(-5).join(" > "),
      "", ink(name + " (" + point + ")") + "  <- " + action,
      ...deps.map(dep => `  +- ${dep} (${locate(dep).join(",")})`)].join("\n");
    stack.pop();
  }
  return locate("SHOVEL").join(",");
}
