import { describe, expect, it } from "vitest";
import {
  emptyGrid,
  hasMoves,
  highestTile,
  move,
  newGame,
  SIZE,
  withRandomTile,
} from "../src/games/2048/logic";

/** Build a grid from a 4x4 array literal. */
const g = (rows: number[][]) => rows.flat();

describe("2048 logic", () => {
  it("newGame spawns exactly two tiles of 2 or 4", () => {
    for (let i = 0; i < 50; i++) {
      const grid = newGame();
      const tiles = grid.filter((v) => v !== 0);
      expect(tiles).toHaveLength(2);
      expect(tiles.every((v) => v === 2 || v === 4)).toBe(true);
    }
  });

  it("merges equal neighbours once per move (left)", () => {
    const r = move(g([[2, 2, 4, 4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), "left");
    expect(r.grid.slice(0, 4)).toEqual([4, 8, 0, 0]);
    expect(r.gained).toBe(12);
    expect(r.moved).toBe(true);
  });

  it("does not chain-merge [2,2,4,0] into 8 in one move", () => {
    const r = move(g([[2, 2, 4, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), "left");
    expect(r.grid.slice(0, 4)).toEqual([4, 4, 0, 0]);
    expect(r.gained).toBe(4);
  });

  it("slides right preserving order", () => {
    const r = move(g([[2, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), "right");
    expect(r.grid.slice(0, 4)).toEqual([0, 0, 0, 4]);
  });

  it("moves up", () => {
    const grid = g([[0, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]]);
    const r = move(grid, "up");
    expect([r.grid[0], r.grid[4], r.grid[8], r.grid[12]]).toEqual([4, 0, 0, 0]);
    expect(r.mergedCells.has(0)).toBe(true);
  });

  it("reports no-op moves", () => {
    const grid = g([[2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(move(grid, "left").moved).toBe(false);
    expect(move(grid, "up").moved).toBe(false);
  });

  it("hasMoves detects locked and open boards", () => {
    const locked = g([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]]);
    expect(hasMoves(locked)).toBe(false);
    expect(hasMoves(emptyGrid())).toBe(true);
    expect(hasMoves(g([[2, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]))).toBe(true);
  });

  it("withRandomTile fills until board is full then stops", () => {
    let grid = emptyGrid();
    let guard = 0;
    while (grid.includes(0) && guard++ < 1000) grid = withRandomTile(grid);
    expect(grid.every((v) => v !== 0)).toBe(true);
    expect(withRandomTile(grid)).toBe(grid); // unchanged, same reference
    expect(highestTile(grid)).toBeGreaterThanOrEqual(2);
    expect(grid).toHaveLength(SIZE * SIZE);
  });
});
