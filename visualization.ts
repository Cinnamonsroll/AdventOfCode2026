const color = process.stdout.isTTY && !("NO_COLOR" in process.env);
export function ink(text: string, code = "92") {
  return color ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export function rainbow(text: string) {
  const colors: Record<string, string> = { r: "91", o: "38;5;208", y: "93", g: "92", b: "94", v: "95" };
  return [...text].map(c => ink(c, colors[c.toLowerCase()] ?? "90")).join("");
}

export function viewport(maxWidth: number, maxHeight: number) {
  return {
    width: Math.max(1, Math.min(maxWidth, (process.stdout.columns || 80) - 3)),
    height: Math.max(1, Math.min(maxHeight, (process.stdout.rows || 24) - 9)),
  };
}

export function bar(done: number, total: number, size = 20) {
  const filled = Math.round(size * done / Math.max(1, total));
  return "[" + ink("=".repeat(filled)) + "-".repeat(size - filled) + "]";
}
