import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const seed = /Seed: (?<seed>.+)/.exec(inputText)!.groups!["seed"]!;
const start = Number(
  /Password start: (?<start>.+)/.exec(inputText)!.groups!["start"],
);
const length = Number(
  /Password length: (?<length>.*)/.exec(inputText)!.groups!["length"],
);

/*
For n = 1..len(seed):
a(n) = seed[n]

For n > len(seed):
a(n) = a(A128076(n - len(seed)))

See https://oeis.org/A128076
*/

function A128076(n: number) {
  // (Round[Sqrt[2 n]]^2 + 3 Round[Sqrt[2 n]] - 2 n)/2
  return (
    (Math.pow(Math.round(Math.sqrt(2 * n)), 2) +
      3 * Math.round(Math.sqrt(2 * n)) -
      2 * n) /
    2
  );
}

function answer(n: number): string {
  if (n <= seed.length) {
    return seed[n - 1]!;
  }
  return answer(A128076(n - seed.length));
}

let finalAnswer = "";
for (let i = 0; i < length; i += 1) {
  finalAnswer += answer(100000000000000 + start + i);
}
console.log(finalAnswer);
