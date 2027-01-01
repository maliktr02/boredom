import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  hasMoves,
  highestTile,
  move,
  newGame,
  withRandomTile,
  type Direction,
  type Grid,
} from "./logic";

export type GameStatus = "playing" | "won" | "lost";

interface Snapshot {
  grid: Grid;
  score: number;
}

interface GameState extends Snapshot {
  best: number;
  status: GameStatus;
  previous: Snapshot | null;
  /** Cells touched by the last move, for animations. */
  lastMove: { mergedCells: ReadonlySet<number> };
  move: (dir: Direction) => void;
  keepPlaying: () => void;
  undo: () => void;
  newGame: () => void;
}

export const useGame2048 = create<GameState>()(
  persist(
    (set, get) => ({
      grid: newGame(),
      score: 0,
      best: 0,
      status: "playing",
      previous: null,
      lastMove: { mergedCells: new Set<number>() },

      move: (dir) => {
        const s = get();
        if (s.status === "lost" || s.status === "won") return;

        const result = move(s.grid, dir);
        if (!result.moved) return;

        const grid = withRandomTile(result.grid);
        const score = s.score + result.gained;
        const best = Math.max(s.best, score);
        const status: GameStatus =
          highestTile(grid) >= 2048 && s.status === "playing"
            ? "won"
            : hasMoves(grid)
              ? "playing"
              : "lost";

        set({
          grid,
          score,
          best,
          status,
          previous: { grid: s.grid, score: s.score },
          lastMove: { mergedCells: result.mergedCells },
        });
      },

      keepPlaying: () => set({ status: "playing" }),

      undo: () => {
        const s = get();
        if (!s.previous) return;
        set({
          grid: s.previous.grid,
          score: s.previous.score,
          status: "playing",
          previous: null,
          lastMove: { mergedCells: new Set() },
        });
      },

      newGame: () =>
        set({
          grid: newGame(),
          score: 0,
          status: "playing",
          previous: null,
          lastMove: { mergedCells: new Set() },
        }),
    }),
    {
      name: "boredom.game.2048",
      partialize: ({ grid, score, best, status }) => ({
        grid,
        score,
        best,
        status,
      }),
    },
  ),
);
