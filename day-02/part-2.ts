import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const program = inputText.trim().split("");
function waypointToOrder(w: string): number {
  return ["r", "v", "b", "g", "y", "o"].indexOf(w);
}
program.sort((a, b) => waypointToOrder(a) - waypointToOrder(b));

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
for (const nextWaypoint of program) {
  let currentWaypoint: string | undefined;
  do {
    const next = gen.next();
    currentWaypoint = next.value;
    distance += 1;
  } while (currentWaypoint != nextWaypoint);
}

console.log(distance);
