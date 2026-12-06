import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

function* waypoints(): Generator<string, string> {
  while (true) {
    yield "r";
    yield "o";
    yield "y";
    yield "g";
    yield "b";
    yield "v";
  }
}

let distance = 0;
const gen = waypoints();
gen.next(); // skip the first "r"
for (const nextWaypoint of inputText.trim()) {
  let currentWaypoint: string | undefined;
  do {
    const next = gen.next();
    currentWaypoint = next.value;
    distance += 1;
  } while (currentWaypoint != nextWaypoint);
}

console.log(distance);
