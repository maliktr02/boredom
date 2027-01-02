import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  fromValues,
  hasMoves,
  highestTile,
  move,
  newGame,
  spawnTile,
  toValues,
  type Direction,
  type Tile,
} from "./logic";
import { sfx, haptic } from "../../platform/sfx";
import { statsFor2048 } from "../../state/stats";

export type GameStatus = "playing" | "won" | "lost";

interface Snapshot {
  tiles: Tile[];
  score: number;
}

interface GameState extends Snapshot {
  best: number;
  status: GameStatus;
  /** merge sources, rendered one extra frame so they visibly slide in */
  dead: Tile[];
  previous: Snapshot | null;
  /** win overlay was shown; do not re-trigger after "keep playing" */
  wonShown: boolean;
  /** this game already counted as one play in stats */
  counted: boolean;
  move: (dir: Direction) => void;
  keepPlaying: () => void;
  undo: () => void;
  newGame: () => void;
}

const DEAD_MS = 150; // must match --dur-tile in 2048.css

let clearDead: ReturnType<typeof setTimeout> | undefined;

export const useGame2048 = create<GameState>()(
  persist(
    (set, get) => ({
      tiles: newGame(),
      score: 0,
      best: 0,
      status: "playing",
      dead: [],
      previous: null,
      wonShown: false,
      counted: false,

      move: (dir) => {
        const s = get();
        if (s.status === "lost" || s.status === "won") return;

        const result = move(s.tiles, dir);
        if (!result.moved) return;

        const alive = [...result.tiles];
        const extra = spawnTile(alive);
        if (extra) alive.push(extra);

        const score = s.score + result.gained;
        const best = Math.max(s.best, score);
        const reached2048 = highestTile(alive) >= 2048;
        const status: GameStatus =
          reached2048 && !s.wonShown
            ? "won"
            : hasMoves(alive)
              ? "playing"
              : "lost";

        // one play per game in the stats screen; a win counts as a play too
        let counted = s.counted;
        if ((status === "won" || status === "lost") && !counted) {
          counted = true;
          if (status === "won") statsFor2048.win(score);
          else statsFor2048.finish(score);
        }

        set({
          tiles: alive,
          dead: result.dead,
          score,
          best,
          status,
          counted,
          wonShown: s.wonShown || status === "won",
          previous: { tiles: s.tiles, score: s.score },
        });
        clearTimeout(clearDead);
        clearDead = setTimeout(
          () => set((st) => (st.dead.length ? { ...st, dead: [] } : st)),
          DEAD_MS,
        );

        if (status === "won") {
          sfx("win");
          haptic([20, 40, 20, 40, 40]);
        } else if (status === "lost") {
          sfx("lose");
          haptic([60, 40, 60]);
        } else {
          sfx("slide");
          if (result.gained > 0) {
            // pitch the knock by the biggest merge of this move
            const top = Math.pow(2, Math.floor(Math.log2(result.gained)));
            sfx("merge", { value: top });
            haptic(top >= 64 ? [10, 18, 14] : 14);
          }
        }
      },

      keepPlaying: () => set({ status: "playing", wonShown: true }),

      undo: () => {
        const s = get();
        if (!s.previous) return;
        set({
          tiles: s.previous.tiles,
          score: s.previous.score,
          status: "playing",
          dead: [],
          previous: null,
        });
        sfx("undo");
        haptic(8);
      },

      newGame: () => {
        set({
          tiles: newGame(),
          score: 0,
          status: "playing",
          dead: [],
          previous: null,
          wonShown: false,
          counted: false,
        });
        sfx("tap");
      },
    }),
    {
      name: "boredom.game.2048",
      version: 2,
      storage: {
        getItem: (name) => {
          const raw = localStorage.getItem(name);
          if (!raw) return null;
          try {
            const parsed = JSON.parse(raw) as {
              state?: Record<string, unknown>;
              version?: number;
            };
            const s = parsed.state ?? {};
            const status = (s.status as GameStatus) ?? "playing";
            // v1 stored `grid`, v2 stores `values`
            const values = (s.values as number[]) ?? (s.grid as number[]) ?? [];
            const tiles = fromValues(values);
            return {
              version: 2,
              // data only — the actions come from the store initializer
              state: {
                tiles: tiles.length ? tiles : newGame(),
                score: (s.score as number) ?? 0,
                best: (s.best as number) ?? 0,
                status,
                dead: [],
                previous: null,
                wonShown: status === "won",
                counted: status !== "playing",
              } as unknown as GameState,
            };
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          const s = value.state;
          localStorage.setItem(
            name,
            JSON.stringify({
              version: 2,
              state: {
                values: toValues(s.tiles),
                score: s.score,
                best: s.best,
                status: s.status,
              },
            }),
          );
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    },
  ),
);
