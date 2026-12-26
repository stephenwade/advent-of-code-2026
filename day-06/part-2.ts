import assert from "node:assert";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const input = inputText
  .trim()
  .split("\n")
  .map((line) => {
    const [id, connectedIdsString] = line.split("-");
    assert(id);
    assert(connectedIdsString);
    return { id, connectedIds: connectedIdsString.split(",") };
  });

class Graph {
  nodes = new Map<string, Set<string>>();

  addNode(node: string) {
    if (!this.nodes.has(node)) {
      this.nodes.set(node, new Set());
    }
  }

  addEdge(a: string, b: string) {
    this.addNode(a);
    this.addNode(b);
    this.nodes.get(a)!.add(b);
    this.nodes.get(b)!.add(a);
  }

  removeNode(node: string) {
    for (const cns of this.nodes.values()) {
      cns.delete(node);
    }
    this.nodes.delete(node);
  }

  removeNodes(nodes: Iterable<string>) {
    for (const node of nodes) {
      this.removeNode(node);
    }
  }

  outerRing(): Iterable<string> {
    return this.nodes[Symbol.iterator]()
      .filter(([, cns]) => cns.size < 4)
      .map(([n]) => n);
  }

  copy(withNodes?: Iterable<string>): Graph {
    if (!withNodes) {
      const result = new Graph();
      result.nodes = structuredClone(this.nodes);
      return result;
    }

    const nodeSubset =
      withNodes instanceof Set
        ? (withNodes as Set<string>)
        : new Set(withNodes);

    const result = new Graph();
    for (const [n, cns] of this.nodes) {
      if (nodeSubset.has(n)) {
        for (const cn of cns) {
          if (nodeSubset.has(cn)) {
            result.addEdge(n, cn);
          }
        }
      }
    }
    return result;
  }
}

const graph = new Graph();
for (const { id, connectedIds } of input) {
  for (const cid of connectedIds) {
    graph.addEdge(id, cid);
  }
}

const outerRing = [...graph.outerRing()];
const size = outerRing.length / 4 + 1;

const corners = graph.nodes[Symbol.iterator]()
  .filter(([, cns]) => cns.size == 2)
  .map(([n]) => n)
  .toArray();
assert(corners.length === 4);

const outerRingGraph = graph.copy(outerRing);

const map: (string | undefined)[][] = Array.from({ length: size }, () =>
  Array.from({ length: size }),
);
const nodesInMap = new Set<string>();

function* outerRingCoords(): Generator<[number, number], void> {
  for (let i = 0; i < size; i += 1) {
    yield [0, i];
  }
  for (let j = 1; j < size; j += 1) {
    yield [j, size - 1];
  }
  for (let i = size - 2; i >= 0; i -= 1) {
    yield [size - 1, i];
  }
  for (let j = size - 2; j >= 1; j -= 1) {
    yield [j, 0];
  }
}

const outerRingCoordsIt = outerRingCoords();

function next<T>(it: Iterator<T>): T {
  const result = it.next();
  if (result.done) {
    throw new RangeError();
  }
  return result.value;
}

const [topCornerI, topCornerJ] = next(outerRingCoordsIt);

const cornerIdx = 0;
map[topCornerI]![topCornerJ] = corners[cornerIdx];
nodesInMap.add(corners[cornerIdx]!);

let prevNode = map[topCornerI]![topCornerJ]!;
for (const [i, j] of outerRingCoordsIt) {
  const currentNode = next(
    outerRingGraph.nodes.get(prevNode)![Symbol.iterator](),
  );
  map[i]![j] = currentNode;
  nodesInMap.add(currentNode);
  outerRingGraph.removeNode(prevNode);
  prevNode = currentNode;
}

while (nodesInMap.size < graph.nodes.size) {
  for (let i = 1; i < size - 1; i += 1) {
    for (let j = 1; j < size - 1; j += 1) {
      const locatorNodes = new Set([map[i - 1]![j]!, map[i]![j - 1]!]);
      const [currentNode] = next(
        graph.nodes[Symbol.iterator]().filter(
          ([n, cns]) => !nodesInMap.has(n) && locatorNodes.isSubsetOf(cns),
        ),
      );
      map[i]![j] = currentNode;
      nodesInMap.add(currentNode);
    }
  }
}

let id1I: number,
  id1J: number,
  id2I: number,
  id2J: number,
  id2026I: number,
  id2026J: number;
for (let i = 0; i < size; i += 1) {
  for (let j = 0; j < size; j += 1) {
    if (map[i]![j] === "1") {
      id1I = i;
      id1J = j;
    } else if (map[i]![j] === "2") {
      id2I = i;
      id2J = j;
    } else if (map[i]![j] === "2026") {
      id2026I = i;
      id2026J = j;
    }
  }
}

assert(id1I!);
assert(id1J!);
assert(id2I!);
assert(id2J!);
assert(id2026I!);
assert(id2026J!);

const id1IShould = 47,
  id1JShould = 30,
  id2IShould = 29,
  id2JShould = 59;

// theoretically I should handle rotating/flipping the matrix into place,
// but for my input it's already in the right orientation.
// so we're not gonna look this gift horse in the mouth.

const translateI = id1IShould - id1I;
const translateJ = id1JShould - id1J;

assert(id2I + translateI === id2IShould);
assert(id2J + translateJ === id2JShould);

const result = [id2026I + translateI, id2026J + translateJ];
console.log(result.join(","));
