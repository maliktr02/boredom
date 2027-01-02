/**
 * 2048 core rules — pure, framework-free, unit-testable.
 * Tiles carry stable ids so the UI can animate movement; a merge keeps the
 * two source tiles ("dead") sliding into the result for one animation frame.
 */

export const SIZE = 4;
export type Direction = "up" | "down" | "left" | "right";

export interface Tile {
  readonly id: number;
  readonly value: number;
  readonly row: number;
  readonly col: number;
  /** spawned this move → pop-in animation */
  readonly spawned?: boolean;
  /** result of a merge this move → pulse animation */
  readonly merged?: boolean;
}

export interface MoveResult {
  /** surviving tiles (repositioned + merge results) */
  tiles: Tile[];
  /** merge sources that slide into their result, then disappear */
  dead: Tile[];
  gained: number;
  moved: boolean;
}

let nextId = 1;
export const makeId = () => nextId++;
/** test helper */
export function resetIds() {
  nextId = 1;
}

export type Grid = readonly (Tile | null)[]; // SIZE*SIZE cells

export const idx = (row: number, col: number) => row * SIZE + col;

/** Collapse tiles to a plain numeric grid (for tests, stats, persistence). */
export function toValues(tiles: readonly Tile[]): number[] {
  const g = Array(SIZE * SIZE).fill(0);
  for (const t of tiles) g[idx(t.row, t.col)] = t.value;
  return g;
}

/** Rebuild tiles (fresh ids) from a numeric grid, e.g. after reload. */
export function fromValues(values: readonly number[]): Tile[] {
  const tiles: Tile[] = [];
  values.forEach((v, i) => {
    if (v)
      tiles.push({
        id: makeId(),
        value: v,
        row: Math.floor(i / SIZE),
        col: i % SIZE,
      });
  });
  return tiles;
}

export function randomEmptyCell(tiles: readonly Tile[]): number {
  const occupied = new Set(tiles.map((t) => idx(t.row, t.col)));
  const empty: number[] = [];
  for (let i = 0; i < SIZE * SIZE; i++) if (!occupied.has(i)) empty.push(i);
  if (empty.length === 0) return -1;
  return empty[Math.floor(Math.random() * empty.length)];
}

export function spawnTile(tiles: readonly Tile[]): Tile | null {
  const cell = randomEmptyCell(tiles);
  if (cell < 0) return null;
  return {
    id: makeId(),
    value: Math.random() < 0.9 ? 2 : 4,
    row: Math.floor(cell / SIZE),
    col: cell % SIZE,
    spawned: true,
  };
}

export function newGame(): Tile[] {
  let tiles: Tile[] = [];
  for (let i = 0; i < 2; i++) {
    const t = spawnTile(tiles);
    if (t) tiles = [...tiles, t];
  }
  return tiles;
}

interface LineCell {
  tile: Tile;
  row: number;
  col: number;
}

/** The 4 lines to process for a direction, head-first (where tiles slide to). */
function lines(dir: Direction): { row: number; col: number }[][] {
  const out: { row: number; col: number }[][] = [];
  for (let k = 0; k < SIZE; k++) {
    const line: { row: number; col: number }[] = [];
    for (let i = 0; i < SIZE; i++) {
      const row = dir === "up" ? i : dir === "down" ? SIZE - 1 - i : k;
      const col = dir === "left" ? i : dir === "right" ? SIZE - 1 - i : k;
      line.push({ row, col });
    }
    out.push(line);
  }
  return out;
}

export function move(tiles: readonly Tile[], dir: Direction): MoveResult {
  const grid = new Map<number, Tile>();
  for (const t of tiles) grid.set(idx(t.row, t.col), t);

  const result: Tile[] = [];
  const dead: Tile[] = [];
  let gained = 0;
  let moved = false;

  const at = (row: number, col: number) => grid.get(idx(row, col));

  for (const line of lines(dir)) {
    const queue: LineCell[] = [];
    for (const cell of line) {
      const tile = at(cell.row, cell.col);
      if (tile) queue.push({ tile, row: cell.row, col: cell.col });
    }
    let cursor = 0;
    for (let q = 0; q < queue.length; q++) {
      const { tile } = queue[q];
      const target = line[cursor];
      const next = queue[q + 1];
      if (next && next.tile.value === tile.value) {
        // merge both into target
        const value = tile.value * 2;
        moved = true;
        gained += value;
        dead.push(
          { ...tile, row: target.row, col: target.col },
          { ...next.tile, row: target.row, col: target.col },
        );
        result.push({
          id: makeId(),
          value,
          row: target.row,
          col: target.col,
          merged: true,
        });
        q += 1; // consume the merged partner
      } else {
        if (tile.row !== target.row || tile.col !== target.col) moved = true;
        result.push({ ...tile, row: target.row, col: target.col });
      }
      cursor += 1;
    }
  }

  return { tiles: result, dead, gained, moved };
}

/** Any legal move left? */
export function hasMoves(tiles: readonly Tile[]): boolean {
  const values = toValues(tiles);
  for (let i = 0; i < values.length; i++) {
    if (values[i] === 0) return true;
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    if (col + 1 < SIZE && values[i] === values[i + 1]) return true;
    if (row + 1 < SIZE && values[i] === values[idx(row + 1, col)]) return true;
  }
  return false;
}

export function highestTile(tiles: readonly Tile[]): number {
  return tiles.reduce((a, t) => Math.max(a, t.value), 0);
}
