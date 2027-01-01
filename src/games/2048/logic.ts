/**
 * 2048 core rules — pure, framework-free, unit-testable.
 * Lives in the "core" layer so the same logic can be reused
 * by tests and future non-React tooling.
 */

export const SIZE = 4;
export type Grid = readonly number[]; // SIZE*SIZE cells, 0 = empty
export type Direction = "up" | "down" | "left" | "right";

export interface MoveResult {
  grid: Grid;
  gained: number;
  moved: boolean;
  /** Indices of cells that resulted from a merge (for pulse animation). */
  mergedCells: ReadonlySet<number>;
}

export function emptyGrid(): Grid {
  return Array(SIZE * SIZE).fill(0);
}

export function randomCell(grid: Grid, rand = Math.random): number {
  const empty: number[] = [];
  grid.forEach((v, i) => v === 0 && empty.push(i));
  if (empty.length === 0) return -1;
  return empty[Math.floor(rand() * empty.length)];
}

export function withRandomTile(grid: Grid, rand = Math.random): Grid {
  const idx = randomCell(grid, rand);
  if (idx === -1) return grid;
  const next = [...grid];
  next[idx] = rand() < 0.9 ? 2 : 4;
  return next;
}

export function newGame(rand = Math.random): Grid {
  return withRandomTile(withRandomTile(emptyGrid(), rand), rand);
}

/** Cell indices grouped into the 4 lines travelling in `dir`, head-first. */
function lineIndices(dir: Direction): number[][] {
  const lines: number[][] = [];
  for (let k = 0; k < SIZE; k++) {
    const line: number[] = [];
    for (let i = 0; i < SIZE; i++) {
      switch (dir) {
        case "left":
          line.push(k * SIZE + i);
          break;
        case "right":
          line.push(k * SIZE + (SIZE - 1 - i));
          break;
        case "up":
          line.push(i * SIZE + k);
          break;
        case "down":
          line.push((SIZE - 1 - i) * SIZE + k);
          break;
      }
    }
    lines.push(line);
  }
  return lines;
}

export function move(grid: Grid, dir: Direction): MoveResult {
  const next = [...grid];
  let gained = 0;
  let moved = false;
  const mergedCells = new Set<number>();

  for (const indices of lineIndices(dir)) {
    const values = indices.map((i) => grid[i]).filter((v) => v !== 0);
    const result: number[] = [];
    const merged: boolean[] = [];

    for (let i = 0; i < values.length; i++) {
      if (i + 1 < values.length && values[i] === values[i + 1]) {
        result.push(values[i] * 2);
        merged.push(true);
        gained += values[i] * 2;
        i++; // consume both tiles
      } else {
        result.push(values[i]);
        merged.push(false);
      }
    }
    while (result.length < SIZE) {
      result.push(0);
      merged.push(false);
    }

    indices.forEach((cell, i) => {
      if (next[cell] !== result[i]) moved = true;
      next[cell] = result[i];
      if (merged[i]) mergedCells.add(cell);
    });
  }

  return { grid: next, gained, moved, mergedCells };
}

export function hasMoves(grid: Grid): boolean {
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === 0) return true;
    const row = i % SIZE;
    if (row + 1 < SIZE && grid[i] === grid[i + 1]) return true;
    if (i + SIZE < grid.length && grid[i] === grid[i + SIZE]) return true;
  }
  return false;
}

export function highestTile(grid: Grid): number {
  return grid.reduce((a, b) => Math.max(a, b), 0);
}
