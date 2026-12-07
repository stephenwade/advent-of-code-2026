import { assert } from "node:console";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const map = inputText
  .trim()
  .split("\n")
  .map((line) => line.split(""));

const mapSize = [map.length, map[0]!.length] as const;

assert(map.every((line) => line.length === mapSize[1]));

function* squares(): Generator<string[], void> {
  for (let size = 2; size <= Math.min(mapSize[0], mapSize[1]); size += 1) {
    for (let pos1 = 0; pos1 <= mapSize[0] - size; pos1 += 1) {
      for (let pos2 = 0; pos2 <= mapSize[1] - size; pos2 += 1) {
        for (let rotation = 0; rotation <= size - 2; rotation += 1) {
          yield [
            map[pos1]![pos2 + rotation]!,
            map[pos1 + size - 1 - rotation]![pos2]!,
            map[pos1 + size - 1]![pos2 + size - 1 - rotation]!,
            map[pos1 + rotation]![pos2 + size - 1]!,
          ];
        }
      }
    }
  }
}

const result = squares()
  .map((square) => Number(square.every((pos) => pos === "#")))
  .reduce((a, b) => a + b);

console.log(result);
