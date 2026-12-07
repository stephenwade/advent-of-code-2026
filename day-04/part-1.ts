import { assert } from "node:console";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const LETTERS = ["r", "o", "y", "g", "b", "v"] as const;
const UNREADABLE = "?";

type Instruction = (typeof LETTERS)[number];
type BarcodeInput = (Instruction | undefined)[];
type Barcode = Instruction[];

const ALL_CHARS = [...LETTERS, UNREADABLE];
const inputs = inputText
  .trim()
  .split("\n")
  .map((line): BarcodeInput => {
    assert(line.length > 0);
    assert(line[Symbol.iterator]().every((char) => ALL_CHARS.includes(char)));
    const result: BarcodeInput = [];
    for (const char of line) {
      if (char === UNREADABLE) {
        result.push(undefined);
      } else {
        result.push(char as Instruction);
      }
    }
    return result;
  });

function* possibleBarcodes(input: BarcodeInput): Generator<Barcode, void> {
  if (input.every((ins) => ins === undefined)) {
    yield ["r"];
    return;
  }

  const usedInstructions = new Set<Instruction>(
    input.filter((ins): ins is Instruction =>
      (LETTERS as readonly unknown[]).includes(ins),
    ),
  );

  function* allBarcodes(
    targetLength: number,
    partialBarcode: Barcode,
  ): Generator<Barcode, void> {
    if (targetLength <= partialBarcode.length) {
      throw new RangeError();
    }
    if (targetLength == partialBarcode.length + 1) {
      for (const ins of usedInstructions) {
        yield [...partialBarcode, ins];
      }
    } else {
      for (const ins of usedInstructions) {
        for (const result of allBarcodes(targetLength, [
          ...partialBarcode,
          ins,
        ])) {
          yield result;
        }
      }
    }
  }

  for (let size = usedInstructions.size; size <= input.length; size += 1) {
    for (const result of allBarcodes(size, [])) {
      yield result;
    }
  }
}

function print(targetLength: number, barcode: Barcode): Barcode {
  const result: Barcode = [];
  while (result.length < targetLength) {
    result.push(...barcode);
  }
  return result;
}

function checkPossibleBarcode(
  input: BarcodeInput,
  instructions: Barcode,
): boolean {
  const attempt = print(input.length, instructions);
  for (let i = 0; i < input.length; i += 1) {
    if (input[i] !== undefined && input[i] !== attempt[i]!) {
      return false;
    }
  }
  return true;
}

let result = 0;
for (const input of inputs) {
  let found = false;
  for (const attempt of possibleBarcodes(input)) {
    if (checkPossibleBarcode(input, attempt)) {
      result += attempt.length;
      found = true;
      break;
    }
  }
  if (!found) throw new RangeError();
}

console.log(result);
