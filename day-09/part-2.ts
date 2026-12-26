import assert from "node:assert";

import type { ValueOf } from "type-fest";

import { readInput } from "../util.ts";

const inputText = readInput(import.meta.dirname);

const Direction = {
  Up: 0,
  Down: 1,
  Left: 2,
  Right: 3,
} as const;
type Direction = ValueOf<typeof Direction>;

function getOppositeDirection(direction: Direction): Direction {
  switch (direction) {
    case Direction.Up:
      return Direction.Down;
    case Direction.Down:
      return Direction.Up;
    case Direction.Left:
      return Direction.Right;
    case Direction.Right:
      return Direction.Left;
  }
}

const TileChar = {
  Obstruction: "#",
  DamagedTrace: ".",
  HorizontalTrace: "-",
  VerticalTrace: "|",
  CornerTraceDownRight: "F",
  CornerTraceDownLeft: "7",
  CornerTraceUpRight: "L",
  CornerTraceUpLeft: "J",
} as const;
type TileChar = ValueOf<typeof TileChar>;
function isTileChar(input: string): input is TileChar {
  return Object.values(TileChar).some((char) => input === char);
}

class DirectionsSet extends Set<Direction> {
  static fromChar(char: TileChar): DirectionsSet {
    const result = new DirectionsSet();

    switch (char) {
      case TileChar.Obstruction:
      case TileChar.DamagedTrace:
        // no connections
        break;
      case TileChar.HorizontalTrace:
        result.add(Direction.Left);
        result.add(Direction.Right);
        break;
      case TileChar.VerticalTrace:
        result.add(Direction.Up);
        result.add(Direction.Down);
        break;
      case TileChar.CornerTraceDownRight:
        result.add(Direction.Down);
        result.add(Direction.Right);
        break;
      case TileChar.CornerTraceDownLeft:
        result.add(Direction.Down);
        result.add(Direction.Left);
        break;
      case TileChar.CornerTraceUpRight:
        result.add(Direction.Up);
        result.add(Direction.Right);
        break;
      case TileChar.CornerTraceUpLeft:
        result.add(Direction.Up);
        result.add(Direction.Left);
        break;
    }

    return result;
  }
}

class Tile {
  isObstructed: boolean;
  connections: DirectionsSet;
  siblings = new Map<Direction, Tile>();

  constructor(char: TileChar) {
    this.connections = DirectionsSet.fromChar(char);
    this.isObstructed = char === TileChar.Obstruction;
  }

  /**
   * After all tiles are in the board, call this method to add corresponding
   * connections to all siblings.
   */
  finishConnectingSiblings() {
    for (const direction of Object.values(Direction)) {
      if (this.connections.has(direction)) {
        const sibling = this.siblings.get(direction);
        assert(sibling);

        const oppositeDirection = getOppositeDirection(direction);
        if (!sibling.connections.has(oppositeDirection)) {
          assert(sibling.connections.size < 2);
          sibling.connections.add(oppositeDirection);
        }
      }
    }
  }

  connect(direction: Direction) {
    assert(this.connections.size < 2);
    assert(!this.connections.has(direction));

    const oppositeDirection = getOppositeDirection(direction);

    const sibling = this.siblings.get(direction);
    assert(sibling);
    assert(sibling.connections.size < 2);
    assert(!sibling.connections.has(oppositeDirection));

    this.connections.add(direction);
    sibling.connections.add(oppositeDirection);
  }

  disconnect(direction: Direction) {
    assert(this.connections.has(direction));

    const oppositeDirection = getOppositeDirection(direction);

    const sibling = this.siblings.get(direction);
    assert(sibling);
    assert(sibling.connections.has(oppositeDirection));

    this.connections.delete(direction);
    sibling.connections.delete(oppositeDirection);
  }

  getAllowedConnections(): Set<Direction> {
    assert(this.connections.size <= 2);

    if (this.connections.size === 2) {
      return new Set();
    }

    const result = new Set<Direction>();
    for (const direction of Object.values(Direction)) {
      if (!this.connections.has(direction)) {
        const sibling = this.siblings.get(direction);
        if (sibling && !sibling.isObstructed && sibling.connections.size < 2) {
          result.add(direction);
        }
      }
    }
    return result;
  }

  getPrintCost(): number | undefined {
    if (this.isObstructed || this.connections.size !== 2) {
      return undefined;
    }

    if (
      this.connections.has(Direction.Up) &&
      this.connections.has(Direction.Down)
    ) {
      return 2;
    }

    if (
      this.connections.has(Direction.Left) &&
      this.connections.has(Direction.Right)
    ) {
      return 3;
    }

    if (
      this.connections.has(Direction.Down) &&
      this.connections.has(Direction.Right)
    ) {
      return 5;
    }

    if (
      this.connections.has(Direction.Down) &&
      this.connections.has(Direction.Left)
    ) {
      return 7;
    }

    if (
      this.connections.has(Direction.Up) &&
      this.connections.has(Direction.Right)
    ) {
      return 11;
    }

    if (
      this.connections.has(Direction.Up) &&
      this.connections.has(Direction.Left)
    ) {
      return 13;
    }
  }
}

class Board extends Array<Tile[]> {
  readonly validTraceLength = 0;

  constructor(input: string) {
    super();

    for (const line of input.trim().split("\n")) {
      const row: Tile[] = [];
      for (const char of line.split("")) {
        assert(isTileChar(char));
        const tile = new Tile(char);
        row.push(tile);
        if (!tile.isObstructed) {
          this.validTraceLength += 1;
        }
      }
      this.push(row);
    }

    // Fill in `siblings`
    for (let i = 0; i < this.length; i += 1) {
      for (let j = 0; j < this[i]!.length; j += 1) {
        const node = this[i]![j]!;

        const nodeUp = this[i - 1]?.[j];
        if (nodeUp) {
          node.siblings.set(Direction.Up, nodeUp);
        }

        const nodeDown = this[i + 1]?.[j];
        if (nodeDown) {
          node.siblings.set(Direction.Down, nodeDown);
        }

        const nodeLeft = this[i]![j - 1];
        if (nodeLeft) {
          node.siblings.set(Direction.Left, nodeLeft);
        }

        const nodeRight = this[i]![j + 1];
        if (nodeRight) {
          node.siblings.set(Direction.Right, nodeRight);
        }
      }
    }

    for (const row of this) {
      for (const tile of row) {
        tile.finishConnectingSiblings();
      }
    }
  }

  isValid({ fromTile }: { fromTile: Tile }): boolean {
    let tile = fromTile;
    let incomingDirection =
      fromTile.connections[Symbol.iterator]().next().value!;
    let cycleLength = 0;
    do {
      if (tile.connections.size !== 2) {
        return true;
      }
      const outgoingDirection = tile.connections[Symbol.iterator]()
        .filter((direction) => direction !== incomingDirection)
        .next().value!;
      tile = tile.siblings.get(outgoingDirection)!;
      incomingDirection = getOppositeDirection(outgoingDirection);
      cycleLength += 1;
    } while (tile !== fromTile);
    return cycleLength === this.validTraceLength;
  }

  solve(): boolean {
    for (const row of this) {
      for (const tile of row) {
        assert(tile.connections.size <= 2);
        if (tile.isObstructed || tile.connections.size === 2) {
          continue;
        }

        const allowedConnections = tile.getAllowedConnections();
        for (const direction of allowedConnections) {
          tile.connect(direction);
          if (this.isValid({ fromTile: tile }) && this.solve()) {
            return true;
          }
          tile.disconnect(direction);
        }
        return false;
      }
    }
    return true;
  }

  getPrintCost(): number {
    let result = 0;
    for (let i = 0; i < this.length; i += 1) {
      for (let j = 0; j < this[i]!.length; j += 1) {
        const tile = this[i]![j]!;
        const printCost = tile.getPrintCost();
        if (printCost) {
          result += printCost * (1 + i + 1000 * j);
        }
      }
    }
    return result;
  }
}

const board = new Board(inputText);

function trySolveOne(): boolean {
  for (const row of board) {
    for (const tile of row) {
      if (tile.isObstructed) {
        continue;
      }

      const allowedConnections = tile.getAllowedConnections();
      if (
        allowedConnections.size > 0 &&
        tile.connections.size + allowedConnections.size === 2
      ) {
        for (const direction of allowedConnections) {
          tile.connect(direction);
        }
        return true;
      }
    }
  }
  return false;
}

while (trySolveOne());

board.solve();

let result = 0;
for (let i = 0; i < board.length; i += 1) {
  for (let j = 0; j < board[i]!.length; j += 1) {
    const tile = board[i]![j]!;
    const printCost = tile.getPrintCost();
    if (printCost) {
      result += printCost * (1 + i + 1000 * j);
    }
  }
}

console.log(result);
