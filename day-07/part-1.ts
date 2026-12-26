import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

interface ExactLocation {
  x: number;
  y: number;
}
interface RelativeLocation {
  dx: number;
  dy: number;
  from: string;
}
interface BetweenLocation {
  a: string;
  b: string;
}

type Location = ExactLocation | RelativeLocation | BetweenLocation;

const exactRegex = /^(?<code>[A-Z]+) is at (?<x>\d+),(?<y>\d+)$/;
const relativeRegex =
  /^(?<code>[A-Z]+) is (?<dx>[+-]\d+),(?<dy>[+-]\d+) from (?<from>[A-Z]+)$/;
const betweenRegex =
  /^(?<code>[A-Z]+) is between (?<a>[A-Z]+) and (?<b>[A-Z]+)$/;
function parseLine(line: string): [string, Location] {
  let match = exactRegex.exec(line);
  if (match) {
    return [
      match.groups!["code"]!,
      {
        x: Number(match.groups!["x"]),
        y: Number(match.groups!["y"]),
      },
    ];
  }

  match = relativeRegex.exec(line);
  if (match) {
    return [
      match.groups!["code"]!,
      {
        dx: Number(match.groups!["dx"]),
        dy: Number(match.groups!["dy"]),
        from: match.groups!["from"]!,
      },
    ];
  }

  match = betweenRegex.exec(line);
  if (match) {
    return [
      match.groups!["code"]!,
      {
        a: match.groups!["a"]!,
        b: match.groups!["b"]!,
      },
    ];
  }

  throw new EvalError();
}

const input = new Map<string, Location>(
  inputText.trim().split("\n").map(parseLine),
);

function solve(code: string): ExactLocation {
  const location = input.get(code)!;
  if ("x" in location) {
    return location;
  }
  if ("dx" in location) {
    const from = solve(location.from);
    return { x: from.x + location.dx, y: from.y + location.dy };
  }
  if ("a" in location) {
    const a = solve(location.a);
    const b = solve(location.b);
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  throw new EvalError();
}

const result = solve("SHOVEL");
console.log(`${result.x},${result.y}`);
