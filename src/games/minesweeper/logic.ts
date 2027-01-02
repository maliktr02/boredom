/**
 * Minesweeper core rules — pure, framework-free, unit-testable.
 * Cells live in one flat array (row-major). State per cell:
 * 0 hidden · 1 flagged · 2 revealed. Mine count per neighbour is derived
 * once at generation so the UI can paint numbers without recomputing.
 */

export interface BoardSize {
  readonly size: number;
  readonly mines: number;
}

/** Locale-neutral chips: "8×8", "10×10", "12×12". */
export const SIZES: readonly BoardSize[] = [
  { size: 8, mines: 10 },
  { size: 10, mines: 17 },
  { size: 12, mines: 30 },
];

export const HIDDEN = 0;
export const FLAGGED = 1;
export const REVEALED = 2;

export interface Board {
  size: number;
  /** 1 where a mine sits, per cell */
  mines: number[];
  /** HIDDEN / FLAGGED / REVEALED per cell */
  cells: number[];
  /** adjacent-mine count per cell (derived, cached) */
  adj: number[];
}

export interface RevealResult {
  board: Board;
  /** cells newly revealed by this action, in reveal order (for stagger) */
  opened: number[];
  /** index of the mine that ended the game, if any */
  boom: number | null;
}

export function neighbors(size: number, i: number): number[] {
  const row = Math.floor(i / size);
  const col = i % size;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < size && c >= 0 && c < size) out.push(r * size + c);
    }
  return out;
}

function withAdj(size: number, mines: number[]): number[] {
  return mines.map((_, i) =>
    neighbors(size, i).reduce((n, j) => n + mines[j], 0),
  );
}

/**
 * Fresh minefield that guarantees the first tap is safe — and that its
 * whole neighbourhood opens (no mine adjacent to the first cell), so the
 * first touch always reveals an area instead of ending the game.
 */
export function generate(
  size: number,
  mines: number,
  safe: number,
  rnd: () => number = Math.random,
): Board {
  const forbidden = new Set([safe, ...neighbors(size, safe)]);
  const pool: number[] = [];
  for (let i = 0; i < size * size; i++) if (!forbidden.has(i)) pool.push(i);
  // Fisher-Yates partial shuffle
  for (let k = 0; k < mines && k < pool.length; k++) {
    const j = k + Math.floor(rnd() * (pool.length - k));
    [pool[k], pool[j]] = [pool[j], pool[k]];
  }
  const field = new Array(size * size).fill(0);
  for (const i of pool.slice(0, mines)) field[i] = 1;
  return {
    size,
    mines: field,
    cells: new Array(size * size).fill(HIDDEN),
    adj: withAdj(size, field),
  };
}

/** Empty hidden board used before the first tap (no mines placed yet). */
export function blank(size: number): Board {
  return {
    size,
    mines: new Array(size * size).fill(0),
    cells: new Array(size * size).fill(HIDDEN),
    adj: new Array(size * size).fill(0),
  };
}

const clone = (b: Board): Board => ({
  size: b.size,
  mines: [...b.mines],
  cells: [...b.cells],
  adj: [...b.adj],
});

/** Reveal `i` (flood-filling through zero cells). Flagged cells ignore taps. */
export function reveal(board: Board, i: number): RevealResult {
  if (board.cells[i] !== HIDDEN) return { board, opened: [], boom: null };
  const b = clone(board);
  if (b.mines[i]) {
    b.cells[i] = REVEALED;
    return { board: b, opened: [i], boom: i };
  }
  const opened: number[] = [];
  const stack = [i];
  while (stack.length) {
    const j = stack.pop()!;
    if (b.cells[j] !== HIDDEN || b.mines[j]) continue;
    b.cells[j] = REVEALED;
    opened.push(j);
    if (b.adj[j] === 0) stack.push(...neighbors(b.size, j));
  }
  return { board: b, opened, boom: null };
}

export function toggleFlag(board: Board, i: number): Board {
  if (board.cells[i] === REVEALED) return board;
  const b = clone(board);
  b.cells[i] = b.cells[i] === FLAGGED ? HIDDEN : FLAGGED;
  return b;
}

export const flagsUsed = (b: Board) =>
  b.cells.reduce((n, c) => n + (c === FLAGGED ? 1 : 0), 0);

/** Chord: tap an opened number whose flags match — opens the leftovers. */
export function chord(board: Board, i: number): RevealResult {
  if (board.cells[i] !== REVEALED || board.adj[i] === 0)
    return { board, opened: [], boom: null };
  const around = neighbors(board.size, i);
  if (around.filter((j) => board.cells[j] === FLAGGED).length !== board.adj[i])
    return { board, opened: [], boom: null };
  let cur = board;
  const opened: number[] = [];
  let boom: number | null = null;
  for (const j of around) {
    if (cur.cells[j] === HIDDEN) {
      const r = reveal(cur, j);
      cur = r.board;
      opened.push(...r.opened);
      if (r.boom !== null) {
        boom = r.boom;
        break;
      }
    }
  }
  return { board: cur, opened, boom };
}

/** Win: every non-mine cell is open. */
export const isWin = (b: Board) =>
  b.cells.every((c, i) => b.mines[i] === 1 || c === REVEALED);

/** Endgame paint: expose all mines, keep real flags, mark wrong flags. */
export function revealMines(b: Board): { board: Board; wrong: number[] } {
  const board = clone(b);
  const wrong: number[] = [];
  board.cells.forEach((c, i) => {
    if (board.mines[i] && c !== FLAGGED) board.cells[i] = REVEALED;
    if (c === FLAGGED && !board.mines[i]) wrong.push(i);
  });
  return { board, wrong };
}

/** Victory paint: flag every remaining mine. */
export function flagAllMines(b: Board): Board {
  const board = clone(b);
  board.cells.forEach((c, i) => {
    if (board.mines[i] && c === HIDDEN) board.cells[i] = FLAGGED;
  });
  return board;
}
