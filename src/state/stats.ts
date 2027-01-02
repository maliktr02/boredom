import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Which catalogue keys appear on the stats screen (playable + soon). */
export const STAT_KEYS = [
  "2048",
  "sudoku",
  "minesweeper",
  "chess",
  "mahjong",
  "battleship",
] as const;
export type StatKey = (typeof STAT_KEYS)[number] | (string & {});

export interface GameStats {
  plays: number;
  best: number;
  wins: number;
}

interface StatsState {
  games: Partial<Record<StatKey, GameStats>>;
  finishGame: (id: StatKey, best?: number) => void;
  winGame: (id: StatKey, best?: number) => void;
  resetAll: () => void;
}

const bump = (
  games: StatsState["games"],
  id: StatKey,
  patch: Partial<GameStats>,
  best?: number,
) => ({
  games: {
    ...games,
    [id]: {
      plays: (games[id]?.plays ?? 0) + (patch.plays ?? 0),
      wins: (games[id]?.wins ?? 0) + (patch.wins ?? 0),
      best: Math.max(games[id]?.best ?? 0, best ?? 0),
    },
  },
});

export const useStats = create<StatsState>()(
  persist(
    (set) => ({
      games: {},
      finishGame: (id, best) => set((s) => bump(s.games, id, { plays: 1 }, best)),
      winGame: (id, best) =>
        set((s) => bump(s.games, id, { plays: 1, wins: 1 }, best)),
      resetAll: () => set({ games: {} }),
    }),
    { name: "boredom.stats" },
  ),
);

/** Typed helpers so game code cannot invent new keys silently. */
export const statsFor2048 = {
  finish: (best?: number) => useStats.getState().finishGame("2048", best),
  win: (best?: number) => useStats.getState().winGame("2048", best),
};

/**
 * Minesweeper's "best" is a *time* in seconds — lower wins — so it merges
 * with Math.min (0 = unset) instead of the generic Math.max.
 */
export const statsForMinesweeper = {
  finish: () => useStats.getState().finishGame("minesweeper"),
  win: (seconds: number) =>
    useStats.setState((s) => {
      const g = s.games.minesweeper ?? { plays: 0, wins: 0, best: 0 };
      return {
        games: {
          ...s.games,
          minesweeper: {
            plays: g.plays + 1,
            wins: g.wins + 1,
            best: g.best ? Math.min(g.best, seconds) : seconds,
          },
        },
      };
    }),
};
