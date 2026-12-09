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

class Graph<T> {
  nodes = new Map<T, Set<T>>();

  addNode(node: T) {
    if (!this.nodes.has(node)) {
      this.nodes.set(node, new Set());
    }
  }

  addEdge(a: T, b: T) {
    this.addNode(a);
    this.addNode(b);
    this.nodes.get(a)!.add(b);
    this.nodes.get(b)!.add(a);
  }

  removeNode(node: T) {
    for (const cns of this.nodes.values()) {
      cns.delete(node);
    }
    this.nodes.delete(node);
  }

  removeNodes(nodes: Iterable<T>) {
    for (const node of nodes) {
      this.removeNode(node);
    }
  }
}

const graph = new Graph<string>();
for (const { id, connectedIds } of input) {
  for (const cid of connectedIds) {
    graph.addEdge(id, cid);
  }
}

while (graph.nodes.size > 1) {
  graph.removeNodes([
    ...graph.nodes[Symbol.iterator]()
      .filter(([, cns]) => cns.size < 4)
      .map(([n]) => n),
  ]);
}

const result = [...graph.nodes][0][0];
console.log(result);
