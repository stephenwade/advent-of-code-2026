import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const numbers = inputText.trim().split("\n").map(Number);

const counts = new Map<number, number>();

for (const number of numbers) {
  counts.set(number, (counts.get(number) ?? 0) + 1);
}

const sortedByCount = [...counts.entries()];
sortedByCount.sort((a, b) => a[1] - b[1]);
console.log(
  sortedByCount
    .slice(0, 3)
    .map((x) => x[0])
    .reduce((a, b) => a * b),
);
