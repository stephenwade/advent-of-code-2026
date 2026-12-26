import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const seed = /Seed: (?<seed>.+)/.exec(inputText)!.groups!["seed"]!;
const start = Number(
  /Password start: (?<start>.+)/.exec(inputText)!.groups!["start"],
);
const length = Number(
  /Password length: (?<length>.*)/.exec(inputText)!.groups!["length"],
);

let password = seed;
for (let i = 0; password.length < start + length; i += 1) {
  const lettersToCopy = password.substring(i, i + (i + 1));
  password += lettersToCopy.split("").toReversed().join("");
}

const result = password.substring(start - 1, start - 1 + length);
console.log(result);
