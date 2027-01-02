import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  blank,
  chord,
  flagAllMines,
  generate,
  isWin,
  REVEALED,
  reveal,
  revealMines,
  toggleFlag,
  SIZES,
  type Board,
} from "./logic";
import { sfx, haptic } from "../../platform/sfx";
import { statsForMinesweeper } from "../../state/stats";

export type MinesStatus = "playing" | "won" | "lost";

interface MinesState {
  sizeIdx: number;
  board: Board;
  /** mines placed / timer running */
  started: boolean;
  status: MinesStatus;
  /** seconds since the first reveal */
  elapsed: number;
  /** wrong flags after a loss (for the crossed-flag paint) */
  wrong: number[];
  /** cells opened by the last action, cleared after the pop animation */
  openFx: number[];
  /** best time per size in seconds; 0 = none yet */
  best: number[];
  /** this game already counted as one play in stats */
  counted: boolean;
  setSize: (idx: number) => void;
  tap: (i: number) => void;
  flag: (i: number) => void;
  tick: () => void;
  newGame: () => void;
}

const fresh = (sizeIdx: number) => ({
  sizeIdx,
  board: blank(SIZES[sizeIdx].size),
  started: false,
  status: "playing" as MinesStatus,
  elapsed: 0,
  wrong: [] as number[],
  openFx: [] as number[],
  counted: false,
});

let clearFx: ReturnType<typeof setTimeout> | undefined;

export const useMinesweeper = create<MinesState>()(
  persist(
    (set, get) => {
      /** shared tail for reveal/chord: boom, win, sounds, fx */
      const settle = (
        board: Board,
        opened: number[],
        boom: number | null,
        sizeIdx: number,
      ) => {
        const s = get();
        if (boom !== null) {
          const { board: shown, wrong } = revealMines(board);
          if (!s.counted) statsForMinesweeper.finish();
          set({ board: shown, wrong, openFx: [], status: "lost", counted: true });
          sfx("lose");
          haptic([60, 40, 60]);
          return;
        }
        if (isWin(board)) {
          const elapsed = s.elapsed;
          if (!s.counted) statsForMinesweeper.win(elapsed);
          const best = [...s.best];
          best[sizeIdx] = best[sizeIdx]
            ? Math.min(best[sizeIdx], elapsed)
            : elapsed;
          set({
            board: flagAllMines(board),
            openFx: [],
            status: "won",
            best,
            counted: true,
          });
          sfx("win");
          haptic([20, 40, 20, 40, 40]);
          return;
        }
        set({ board, openFx: opened, started: true });
        if (boom === null && opened.length) {
          if (opened.length > 3) sfx("slide");
          else sfx("tap");
          haptic(8);
        }
        clearTimeout(clearFx);
        clearFx = setTimeout(
          () => set((st) => (st.openFx.length ? { ...st, openFx: [] } : st)),
          350,
        );
      };

      return {
        ...fresh(0),
        best: [0, 0, 0],

        setSize: (idx) => {
          if (idx === get().sizeIdx) return;
          set(fresh(idx));
          sfx("tap");
        },

        tap: (i) => {
          const s = get();
          if (s.status !== "playing") return;
          if (!s.started) {
            const { size, mines } = SIZES[s.sizeIdx];
            const board = generate(size, mines, i);
            const r = reveal(board, i);
            settle(r.board, r.opened, r.boom, s.sizeIdx);
            return;
          }
          const target = s.board.cells[i];
          const r =
            target === REVEALED ? chord(s.board, i) : reveal(s.board, i);
          if (r.board === s.board && !r.opened.length && r.boom === null) {
            sfx("tap"); // flagged or already-open without chord — light feedback
            return;
          }
          settle(r.board, r.opened, r.boom, s.sizeIdx);
        },

        flag: (i) => {
          const s = get();
          if (s.status !== "playing" || s.board.cells[i] === REVEALED) return;
          set({ board: toggleFlag(s.board, i) });
          sfx("tap");
          haptic(14);
        },

        tick: () => {
          const s = get();
          if (s.started && s.status === "playing")
            set({ elapsed: s.elapsed + 1 });
        },

        newGame: () => {
          set(fresh(get().sizeIdx));
          sfx("tap");
        },
      };
    },
    {
      name: "boredom.game.minesweeper",
      partialize: (s) => {
        const { openFx: _openFx, ...rest } = s;
        return rest;
      },
    },
  ),
);
