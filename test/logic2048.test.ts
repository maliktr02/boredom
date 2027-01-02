import { describe, expect, it } from "vitest";
import {
  fromValues,
  hasMoves,
  highestTile,
  move,
  newGame,
  SIZE,
  spawnTile,
  toValues,
  type Direction,
  type Tile,
} from "../src/games/2048/logic";

/** Run a move on a 4x4 array literal and return the plain value grid. */
const run = (rows: number[][], dir: Direction) => {
  const r = move(fromValues(rows.flat()), dir);
  return { grid: toValues(r.tiles), gained: r.gained, moved: r.moved, tiles: r.tiles };
};

const ZEROS = [0, 0, 0, 0];

describe("2048 logic", () => {
  it("newGame spawns exactly two tiles of 2 or 4", () => {
    for (let i = 0; i < 50; i++) {
      const tiles = newGame();
      expect(tiles).toHaveLength(2);
      expect(tiles.every((t) => t.value === 2 || t.value === 4)).toBe(true);
      // stable, unique ids on distinct cells
      expect(new Set(tiles.map((t) => t.id)).size).toBe(2);
    }
  });

  it("merges equal neighbours once per move (left)", () => {
    const r = run([[2, 2, 4, 4], ...Array(3).fill(ZEROS)], "left");
    expect(r.grid.slice(0, 4)).toEqual([4, 8, 0, 0]);
    expect(r.gained).toBe(12);
    expect(r.moved).toBe(true);
  });

  it("does not chain-merge [2,2,4,0] into 8 in one move", () => {
    const r = run([[2, 2, 4, 0], ...Array(3).fill(ZEROS)], "left");
    expect(r.grid.slice(0, 4)).toEqual([4, 4, 0, 0]);
    expect(r.gained).toBe(4);
  });

  it("slides right preserving order", () => {
    const r = run([[2, 0, 0, 2], ...Array(3).fill(ZEROS)], "right");
    expect(r.grid.slice(0, 4)).toEqual([0, 0, 0, 4]);
  });

  it("moves up and marks the merge result", () => {
    const r = run(
      [[0, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [2, 0, 0, 0]],
      "up",
    );
    expect([r.grid[0], r.grid[4], r.grid[8], r.grid[12]]).toEqual([4, 0, 0, 0]);
    expect(r.tiles.some((t) => t.merged)).toBe(true);
  });

  it("keeps merge sources in `dead` sliding to the result cell", () => {
    const r = move(fromValues([2, 2, 0, 0, ...Array(12).fill(0)]), "left");
    expect(r.dead).toHaveLength(2);
    expect(r.dead.every((t) => t.row === 0 && t.col === 0)).toBe(true);
  });

  it("preserves tile ids when tiles only slide", () => {
    const tiles = fromValues([0, 2, 0, 0, ...Array(12).fill(0)]);
    const [before] = tiles;
    const r = move(tiles, "left");
    expect(r.tiles[0].id).toBe(before.id);
    expect(r.tiles[0]).toMatchObject({ row: 0, col: 0 });
  });

  it("reports no-op moves", () => {
    expect(run([[2, 0, 0, 0], ...Array(3).fill(ZEROS)], "left").moved).toBe(false);
    expect(run([[2, 0, 0, 0], ...Array(3).fill(ZEROS)], "up").moved).toBe(false);
  });

  it("hasMoves detects locked and open boards", () => {
    const locked = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    expect(hasMoves(fromValues(locked.flat()))).toBe(false);
    expect(hasMoves(fromValues(Array(SIZE * SIZE).fill(0)))).toBe(true);
    expect(hasMoves(fromValues([2, 2, 0, 0, ...Array(12).fill(0)]))).toBe(true);
  });

  it("spawnTile fills the board and then returns null", () => {
    let tiles: Tile[] = [];
    for (let guard = 0; guard < 100 && tiles.length < SIZE * SIZE; guard++) {
      const t = spawnTile(tiles);
      if (!t) break;
      tiles = [...tiles, t];
    }
    expect(tiles).toHaveLength(SIZE * SIZE);
    expect(spawnTile(tiles)).toBeNull();
    expect(highestTile(tiles)).toBeGreaterThanOrEqual(2);
  });
});
