import { describe, expect, it } from "vitest";
import {
  blank,
  chord,
  FLAGGED,
  flagsUsed,
  generate,
  HIDDEN,
  isWin,
  neighbors,
  REVEALED,
  reveal,
  revealMines,
  flagAllMines,
  toggleFlag,
} from "./logic";

/** Hand-built board helper: "X" = mine, "." = empty, rows split by "/". */
function boardFrom(rows: string): {
  size: number;
  mines: number[];
  cells: number[];
  adj: number[];
} {
  const lines = rows.split("/");
  const size = lines[0].length;
  const mines = [...rows.replaceAll("/", "")].map((c) => (c === "X" ? 1 : 0));
  const cells = new Array(mines.length).fill(HIDDEN);
  const adj = mines.map((_, i) =>
    neighbors(size, i).reduce((n, j) => n + mines[j], 0),
  );
  return { size, mines, cells, adj };
}

describe("neighbors", () => {
  it("corner has 3, edge 5, center 8", () => {
    expect(neighbors(4, 0)).toHaveLength(3);
    expect(neighbors(4, 1)).toHaveLength(5);
    expect(neighbors(4, 5)).toHaveLength(8);
  });
});

describe("generate", () => {
  it("places the requested mines and keeps first tap + neighbourhood safe", () => {
    for (let seed = 0; seed < 50; seed++) {
      let k = seed;
      const rnd = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
      const b = generate(8, 10, 27, rnd);
      expect(b.mines.reduce((a, c) => a + c, 0)).toBe(10);
      expect(b.mines[27]).toBe(0);
      for (const j of neighbors(8, 27)) expect(b.mines[j]).toBe(0);
    }
  });

  it("adjacency counts match the mines", () => {
    const b = boardFrom("X../..../....");
    expect(b.adj[0]).toBe(0);
    expect(b.adj[4]).toBe(1);
  });
});

describe("reveal", () => {
  it("flood-fills through zeros and stops at numbers", () => {
    // mine in one corner: tapping the opposite corner floods the board
    const b = boardFrom("..X/.../...");
    const r = reveal(b, 8);
    expect(r.boom).toBeNull();
    expect(r.board.cells[8]).toBe(REVEALED);
    expect(r.board.cells[2]).toBe(HIDDEN); // mine stays hidden
    expect(r.opened).toHaveLength(8);
  });

  it("opening a mine booms", () => {
    const b = boardFrom("..X/.../...");
    const r = reveal(b, 2);
    expect(r.boom).toBe(2);
    expect(r.board.cells[2]).toBe(REVEALED);
  });

  it("ignores flagged and revealed cells", () => {
    const b = boardFrom(".../.../...");
    const flagged = toggleFlag(b, 0);
    expect(reveal(flagged, 0).opened).toHaveLength(0);
    const opened = reveal(b, 0);
    expect(reveal(opened.board, 0).opened).toHaveLength(0);
  });

  it("is pure — input board is untouched", () => {
    const b = boardFrom("..X/.../...");
    reveal(b, 2);
    expect(b.cells).toEqual(new Array(9).fill(HIDDEN));
  });
});

describe("flags", () => {
  it("toggle + count", () => {
    const b = boardFrom(".../.../...");
    const f = toggleFlag(toggleFlag(toggleFlag(b, 0), 1), 0);
    expect(f.cells[0]).toBe(HIDDEN);
    expect(f.cells[1]).toBe(FLAGGED);
    expect(flagsUsed(f)).toBe(1);
  });
});

describe("chord", () => {
  it("opens leftovers when flags match, booms when they don't", () => {
    const b = boardFrom("X../.../...");
    b.cells[4] = REVEALED; // number 1 (mine at 0)
    // not enough flags → no-op
    expect(chord(b, 4).opened).toHaveLength(0);
    // flag the mine → chord opens the rest
    const f = toggleFlag(b, 0);
    const r = chord(f, 4);
    expect(r.boom).toBeNull();
    expect(r.opened.length).toBeGreaterThan(0);
    // misflag: flag an empty cell next to a lone mine and chord → boom
    const b2 = boardFrom("..X/.../...");
    b2.cells[1] = REVEALED; // number 1
    const bad = toggleFlag(b2, 0); // wrong flag
    expect(chord(bad, 1).boom).toBe(2);
  });
});

describe("endgame", () => {
  const won = boardFrom("..X/.../...");
  won.cells = won.cells.map((_c, i) => (i === 2 ? FLAGGED : REVEALED));
  it("detects the win", () => expect(isWin(won)).toBe(true));

  it("revealMines exposes mines and reports wrong flags", () => {
    const b = boardFrom("..X/.../...");
    b.cells = b.cells.map((_, i) => (i === 0 ? FLAGGED : HIDDEN));
    b.cells[2] = HIDDEN;
    const r = revealMines(b);
    expect(r.board.cells[2]).toBe(REVEALED);
    expect(r.wrong).toEqual([0]);
  });

  it("flagAllMines closes the board with flags", () => {
    const b = boardFrom("X../.../..X");
    b.cells[0] = REVEALED;
    const f = flagAllMines(b);
    expect(f.cells[8]).toBe(FLAGGED); // mine got flagged
    expect(f.cells[1]).toBe(HIDDEN); // plain cell untouched
    expect(f.cells[0]).toBe(REVEALED); // already-open cells stay as they were
  });

  it("blank board has no mines and is not a win", () => {
    const b = blank(8);
    expect(b.mines.every((m) => !m)).toBe(true);
    expect(isWin(b)).toBe(false);
  });
});
