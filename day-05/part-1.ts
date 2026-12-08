import { assert } from "node:console";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

type Key = (input: number) => number;
const keys: Key[] = inputText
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

function* buttonPresses(maxLength: number): Generator<Key[], void> {
  function* allButtonPresses(
    targetLength: number,
    partialPresses: Key[],
  ): Generator<Key[], void> {
    if (targetLength <= partialPresses.length) {
      throw new RangeError();
    }
    if (targetLength == partialPresses.length + 1) {
      for (const key of keys) {
        yield [...partialPresses, key];
      }
    } else {
      for (const key of keys) {
        for (const result of allButtonPresses(targetLength, [
          ...partialPresses,
          key,
        ])) {
          yield result;
        }
      }
    }
  }

  yield [];
  for (let i = 1; i <= maxLength; i += 1) {
    for (const result of allButtonPresses(i, [])) {
      yield result;
    }
  }
}

const reachable = new Set<number>();
for (const sequence of buttonPresses(3)) {
  reachable.add(sequence.reduce<number>((acc, key) => key(acc), 0));
}

const result = reachable[Symbol.iterator]().reduce((a, b) => a + b);
console.log(result);
