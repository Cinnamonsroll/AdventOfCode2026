import { solve, type Step } from "./part1.js";
import { bar, ink, viewport } from "../visualization.js";

export const delay = 40;

const ROWS = 9;
const MIDDLE = Math.floor((ROWS - 1) / 2);

export function* visualize() {
  const steps: Step[] = [];
  const answer = solve((step) => steps.push(step));
  const program = steps[0]!.program;
  const history = [2026, ...steps.map(({ acc }) => acc)];
  const low = Math.min(...history);
  const high = Math.max(...history);
  const peak = Math.max(Math.abs(low), Math.abs(high)) || 1;
  const level = (value: number) =>
    MIDDLE -
    Math.round(Math.sign(value) * Math.sqrt(Math.abs(value) / peak) * MIDDLE);
  const { width } = viewport(96, 24);
  const group = Math.ceil(history.length / Math.max(40, width));
  const columns = Math.ceil(history.length / group);
  const values = Array.from(
    { length: columns },
    (_, column) => history[Math.min(history.length, (column + 1) * group) - 1]!,
  );

  function picture(index: number) {
    const step = steps[index];
    const done = Math.min(index + 1, steps.length);
    const acc = index < 0 ? 2026 : (step?.acc ?? answer);
    const outcome =
      !step || step.taken === undefined
        ? ""
        : step.taken
          ? "condition passed"
          : "condition skipped";
    const lines = [
      `Logistics software  |  instruction ${done}/${steps.length}  |  pi is item 2026`,
      `${bar(done, steps.length, 12)}  acc = ${acc}  ${outcome}`,
      "",
    ];

    const start = Math.max(0, Math.min(program.length - 10, done - 6));
    for (let i = start; i < Math.min(program.length, start + 10); i++) {
      const { taken } = steps[i]!;
      const number = `${i + 1}`.padStart(3);
      const mark = i === index ? ink("@", "1;93") : " ";
      const text =
        i === index
          ? ink(program[i]!, "1;93")
          : i > index || taken === false
            ? ink(program[i]!, "90")
            : program[i]!;
      const note =
        i > index || taken === undefined
          ? ""
          : taken
            ? ink("+", "92")
            : ink("x", "91");
      lines.push(`${mark} ${number}  ${text}${note ? " " + note : ""}`);
    }

    const drawn = index < 0 ? 0 : Math.floor((index + 1) / group) + 1;
    const live =
      index < 0 || index >= steps.length ? -1 : Math.floor((index + 1) / group);
    lines.push("");
    for (let row = 0; row < ROWS; row++) {
      let line = "";
      for (let column = 0; column < columns; column++) {
        if (column >= drawn) {
          line += " ";
          continue;
        }
        const spot = level(
          column === live ? history[index + 1]! : values[column]!,
        );
        const from = Math.min(spot, MIDDLE);
        const to = Math.max(spot, MIDDLE);
        line +=
          row === spot
            ? ink(column === live ? "@" : "#", column === live ? "1;93" : "92")
            : row >= from && row <= to
              ? ink(":", "90")
              : row === MIDDLE
                ? ink("-", "90")
                : " ";
      }
      lines.push(line);
    }
    lines.push(
      `acc trace (sqrt)  low ${low}  high ${high}  1 col = ${group} instr`,
      "@ latest   # acc   - zero   : bar",
    );

    if (index === steps.length) {
      lines.push("", `The hard copy of pi is stored at location ID ${answer}`);
    }
    return lines.join("\n");
  }

  yield picture(-1);
  for (let index = 0; index < steps.length; index++) yield picture(index);
  yield picture(steps.length);
  return answer;
}
