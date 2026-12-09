import { solve } from "./part1.js";
import { ink, viewport } from "../visualization.js";

const track: Record<string, string[]> = {
  "|": [" | ", " | ", " | "], "-": ["   ", "---", "   "],
  F: ["   ", " +-", " | "], "7": ["   ", "-+ ", " | "],
  L: [" | ", " +-", "   "], J: [" | ", "-+ ", "   "],
  ".": ["   ", " . ", "   "], "#": ["###", "###", "###"],
};

export function* visualize() {
  let initial: string[] = [], previous: string[] = [];
  const passes: { x: number; y: number; tile: string }[][] = [];
  const total = solve(board => {
    const rows = board.map(row => row.join(""));
    if (!previous.length) initial = rows;
    else {
      const edits = [];
      for (const [y, row] of rows.entries()) {
        for (let x = 0; x < row.length; x++) {
          if (row[x] !== previous[y]![x]) edits.push({ x, y, tile: row[x]! });
        }
      }
      passes.push(edits);
    }
    previous = rows;
  });

  const board = initial.map(row => [...row]);
  let remaining = initial.join("").split(".").length - 1;
  const size = viewport(75, 21);
  const cols = Math.min(board[0]!.length, Math.max(1, Math.floor(size.width / 3)));
  const rows = Math.min(board.length, Math.max(1, Math.floor(size.height / 3)));
  let left = 0, top = 0;
  function picture(pass: number, cx = -1, cy = -1) {
    if (cx >= 0 && (cx < left || cx >= left + cols || cy < top || cy >= top + rows)) {
      left = Math.max(0, Math.min(board[0]!.length - cols, cx - Math.floor(cols / 2)));
      top = Math.max(0, Math.min(board.length - rows, cy - Math.floor(rows / 2)));
    }
    const lines = [];
    for (let y = top; y < top + rows; y++) {
      for (let sub = 0; sub < 3; sub++) {
        let line = "";
        for (let x = left; x < left + cols; x++) {
          const tile = board[y]![x]!;
          const piece = track[tile]![sub]!;
          if (x === cx && y === cy) line += ink(sub === 1 ? piece[0] + "@" + piece[2] : piece, "1;93");
          else line += ink(piece, tile === "." || tile === "#" ? "90" : "92");
        }
        lines.push(line);
      }
    }
    return [`Circuit repair   |   pass ${pass}   |   damaged ${remaining}`,
      `View starts at row ${top + 1}, col ${left + 1}   |   @ latest repair`, "",
      ...lines, "", cx >= 0 ? `Placed ${board[cy]![cx]} at row ${cy + 1}, col ${cx + 1}` : "Original traces"].join("\n");
  }
  yield picture(0);
  for (const [p, edits] of passes.entries()) {
    const batch = Math.max(1, Math.ceil(edits.length / 24));
    for (const [i, edit] of edits.entries()) {
      board[edit.y]![edit.x] = edit.tile;
      remaining--;
      if (i % batch === 0 || i === edits.length - 1) yield picture(p + 1, edit.x, edit.y);
    }
  }
  return total;
}
