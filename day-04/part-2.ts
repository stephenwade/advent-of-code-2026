import { exit } from "node:process";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const input = inputText.replaceAll("\n", "");

for (let i = 1; i <= input.length; i += 1) {
  const subsequence = input.substring(0, i);

  let trialBarcode = "";
  while (trialBarcode.length < input.length) {
    trialBarcode += subsequence;
  }
  trialBarcode = trialBarcode.substring(0, input.length);

  let success = true;
  for (let j = 0; j < input.length; j += 1) {
    if (trialBarcode[Symbol.iterator]().every((ch) => ch === "?")) {
      success = false;
      break;
    }
    if (
      input[j] !== "?" &&
      trialBarcode[j] !== "?" &&
      input[j] !== trialBarcode[j]
    ) {
      success = false;
      break;
    }
  }
  if (success) {
    console.log(i);
    exit(0);
  }
}

throw new RangeError();
