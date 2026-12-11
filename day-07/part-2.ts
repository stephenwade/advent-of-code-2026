import assert from "node:assert";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

type Coordinates = [number, number];
class Location {
  code: string;
  coords?: Coordinates;
  relativeRef?: { d: Coordinates; from: string };
  betweenRef?: { a: string | Coordinates; b: string | Coordinates };
  vectorRef?: { from: string | Coordinates; to: string | Coordinates };

  constructor(code: string) {
    this.code = code;
  }

  static exact(code: string, coords: Coordinates): Location {
    const result = new Location(code);
    result.coords = coords;
    return result;
  }

  static relative(code: string, d: Coordinates, from: string): Location {
    const result = new Location(code);
    result.relativeRef = { d, from };
    return result;
  }

  static between(code: string, a: string, b: string): Location {
    const result = new Location(code);
    result.betweenRef = { a, b };
    return result;
  }

  static vector(code: string, from: string, to: string): Location {
    const result = new Location(code);
    result.vectorRef = { from, to };
    return result;
  }

  get isExact() {
    return Boolean(this.coords);
  }

  solve(code: string, coords: Coordinates) {
    if (this.relativeRef) {
      if (this.relativeRef.from === code) {
        const [dx, dy] = this.relativeRef.d;
        const [x, y] = coords;
        this.coords = [x + dx, y + dy];
        delete this.relativeRef;
      }
    } else if (this.betweenRef) {
      if (this.betweenRef.a === code) {
        this.betweenRef.a = coords;
      } else if (this.betweenRef.b === code) {
        this.betweenRef.b = coords;
      }
      if (
        Array.isArray(this.betweenRef.a) &&
        Array.isArray(this.betweenRef.b)
      ) {
        const [ax, ay] = this.betweenRef.a;
        const [bx, by] = this.betweenRef.b;
        this.coords = [(ax + bx) / 2, (ay + by) / 2];
        delete this.betweenRef;
      }
    } else if (this.vectorRef) {
      if (this.vectorRef.from === code) {
        this.vectorRef.from = coords;
      } else if (this.vectorRef.to === code) {
        this.vectorRef.to = coords;
      }
      if (
        Array.isArray(this.vectorRef.from) &&
        Array.isArray(this.vectorRef.to)
      ) {
        const [fromx, fromy] = this.vectorRef.from;
        const [tox, toy] = this.vectorRef.to;
        this.coords = [tox - fromx + tox, toy - fromy + toy];
        delete this.vectorRef;
      }
    }
  }
}

const exactRegex = /^(?<code>[A-Z]+) is at (?<x>\d+),(?<y>\d+)$/;
const relativeRegex =
  /^(?<code>[A-Z]+) is (?<dx>[+-]\d+),(?<dy>[+-]\d+) from (?<from>[A-Z]+)$/;
const betweenRegex =
  /^(?<code>[A-Z]+) is between (?<a>[A-Z]+) and (?<b>[A-Z]+)$/;
function parseLine(line: string): Location[] {
  let match = exactRegex.exec(line);
  if (match) {
    const code = match.groups!["code"];
    const x = Number(match.groups!["x"]);
    const y = Number(match.groups!["y"]);

    return [Location.exact(code, [x, y])];
  }

  match = relativeRegex.exec(line);
  if (match) {
    const code = match.groups!["code"];
    const dx = Number(match.groups!["dx"]);
    const dy = Number(match.groups!["dy"]);
    const from = match.groups!["from"];

    return [
      Location.relative(code, [dx, dy], from),
      Location.relative(from, [-dx, -dy], code),
    ];
  }

  match = betweenRegex.exec(line);
  if (match) {
    const code = match.groups!["code"];
    const a = match.groups!["a"];
    const b = match.groups!["b"];

    return [
      Location.between(code, a, b),
      Location.vector(a, b, code),
      Location.vector(b, a, code),
    ];
  }

  throw new EvalError();
}

const input: Location[] = [];
let X: Location | undefined;
for (const line of inputText.trim().split("\n")) {
  const locs = parseLine(line);
  for (const loc of locs) {
    if (loc.code === "X") {
      assert(!X);
      X = loc;
    }
    input.push(loc);
  }
}
assert(X);

while (!X.isExact) {
  console.log(X);
  const anExactIdx = input.findIndex((loc) => loc.isExact);
  assert(anExactIdx !== -1);
  const [anExactLoc] = input.splice(anExactIdx, 1);
  for (const loc of input) {
    loc.solve(anExactLoc.code, anExactLoc.coords!);
  }
}

console.log(X.coords!.join(","));
