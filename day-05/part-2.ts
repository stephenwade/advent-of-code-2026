import { assert } from "node:console";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

type Key = (input: number) => number;
let keys: Key[] = inputText
  .trim()
  .split(" ")
  .map((inputKey) => {
    assert(inputKey.at(0) === "[");
    assert(inputKey.at(-1) === "]");
    inputKey = inputKey.substring(1, inputKey.length - 1);

    if (inputKey === "oct") {
      return (input) => Number.parseInt(input.toString(8));
    }
    if (inputKey === "bksp") {
      return (input) => {
        let str = input.toString();
        str = str.substring(0, str.length - 1);
        return str ? Number.parseInt(str) : 0;
      };
    }
    if (inputKey.startsWith("*")) {
      const operand = Number.parseInt(inputKey.substring(1));
      return (input) => input * operand;
    }
    if (inputKey.startsWith("/")) {
      const operand = Number.parseInt(inputKey.substring(1));
      return (input) => Math.floor(input / operand);
    }
    if (inputKey.includes("->")) {
      const operands = inputKey.split("->");
      assert(operands.length === 2);
      return (input) =>
        Number.parseInt(
          input.toString().replaceAll(operands[0]!, operands[1]!),
        );
    }
    return (input) => Number.parseInt(input.toString() + inputKey);
  });
keys = keys.map((fn) => (input) => {
  const result = fn(input);
  return result.toString().length > 4 ? input : result;
});

const seenNumbers = new Set<number>();

function tryAllKeys(round: Set<number>) {
  const newThisRound = new Set<number>();
  for (const start of round) {
    for (const key of keys) {
      const nextNumber = key(start);
      if (!seenNumbers.has(nextNumber)) {
        seenNumbers.add(nextNumber);
        newThisRound.add(nextNumber);
      }
    }
  }
  return newThisRound;
}

seenNumbers.add(0);
for (let newThisRound = seenNumbers; newThisRound.size > 0;) {
  newThisRound = tryAllKeys(newThisRound);
}

const result = seenNumbers[Symbol.iterator]().reduce((a, b) => a + b);
console.log(result);
