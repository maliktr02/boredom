import type { ReactNode } from "react";

/* Hand-drawn-feeling game illustrations: monochrome ink shapes on slight
   rotations with a single teal accent. `currentColor` keeps them in theme
   for free (light ink → dark ink). */

type ArtProps = { className?: string };
type Art = (p: ArtProps) => ReactNode;

export function Art2048({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <g fill="currentColor">
        <rect x="10" y="20" width="30" height="30" rx="7" opacity="0.18" transform="rotate(-7 25 35)" />
        <rect x="46" y="13" width="32" height="32" rx="7" opacity="0.42" transform="rotate(4 62 29)" />
        <rect x="85" y="22" width="27" height="27" rx="7" fill="var(--accent)" transform="rotate(-3 98 35)" />
      </g>
      <g
        fontSize="15"
        fontWeight="700"
        textAnchor="middle"
        style={{ fontFamily: "inherit" }}
      >
        <text x="25" y="41" fill="currentColor">2</text>
        <text x="62" y="34" fill="var(--bg)">4</text>
        <text x="98" y="41" fill="var(--accent-fg)">8</text>
      </g>
    </svg>
  );
}

export function ArtSudoku({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <g transform="rotate(-2 52 36)">
        <rect x="28" y="12" width="48" height="48" rx="6" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <path d="M44 12v48M60 12v48M28 28h48M28 44h48" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
        <rect x="60" y="28" width="16" height="16" fill="var(--accent)" opacity="0.9" />
        <g fill="currentColor" fontSize="11" fontWeight="700" textAnchor="middle" style={{ fontFamily: "inherit" }}>
          <text x="36" y="24">5</text>
          <text x="52" y="40">3</text>
          <text x="68" y="40" fill="var(--accent-fg)">7</text>
          <text x="36" y="56">9</text>
        </g>
      </g>
      <g fill="currentColor">
        <rect x="88" y="44" width="8" height="8" rx="2" opacity="0.2" transform="rotate(6 92 48)" />
        <rect x="98" y="34" width="12" height="12" rx="3" opacity="0.38" transform="rotate(-5 104 40)" />
      </g>
    </svg>
  );
}

export function ArtMines({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <g transform="rotate(-4 40 40)">
        <circle cx="40" cy="40" r="15" fill="currentColor" />
        <path
          d="M40 19v-6M40 61v6M19 40h-6M61 40h6M25 25l-4-4M55 25l4-4M25 55l-4 4M55 55l4 4"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="35" cy="35" r="3.2" fill="var(--bg)" />
      </g>
      <g transform="rotate(3 92 40)">
        <path d="M88 58V22" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M90 21h17l-8.5 9z" fill="var(--accent)" />
        <path d="M79 59h18" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function ArtChess({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <ellipse cx="56" cy="64" rx="24" ry="4" fill="currentColor" opacity="0.14" />
      <text
        x="56"
        y="58"
        textAnchor="middle"
        fontSize="54"
        fill="currentColor"
        transform="rotate(-3 56 40)"
      >
        ♞
      </text>
      <circle cx="88" cy="52" r="7" fill="var(--accent)" />
      <circle cx="86" cy="50" r="1.6" fill="var(--accent-fg)" />
    </svg>
  );
}

export function ArtMahjong({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <g transform="rotate(-4 56 38)">
        <rect x="38" y="12" width="34" height="46" rx="7" fill="currentColor" opacity="0.22" />
        <rect x="44" y="16" width="34" height="46" rx="7" fill="var(--surface-4)" stroke="currentColor" strokeWidth="2" />
        <circle cx="61" cy="39" r="12" fill="none" stroke="var(--accent)" strokeWidth="3.4" />
        <circle cx="61" cy="39" r="4" fill="var(--accent)" />
      </g>
      <g fill="currentColor" opacity="0.3">
        <rect x="88" y="26" width="18" height="26" rx="5" transform="rotate(8 97 39)" />
      </g>
    </svg>
  );
}

export function ArtBattleship({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" opacity="0.4">
        <path d="M30 12h48M30 24h48M30 36h48M30 48h48M30 60h48" />
        <path d="M30 8v56M42 8v56M54 8v56M66 8v56M78 8v56" />
      </g>
      <g transform="rotate(-6 54 30)">
        <rect x="34" y="24" width="44" height="12" rx="5" fill="currentColor" opacity="0.75" />
        <rect x="50" y="17" width="12" height="8" rx="3" fill="currentColor" opacity="0.75" />
      </g>
      <g stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" fill="none">
        <circle cx="88" cy="46" r="9" />
        <path d="M88 31v-6M88 67v-6M73 46h-6M109 46h-6" />
      </g>
    </svg>
  );
}

/** Illustration per game key (matches the `game.<id>` i18n prefix). */
export const GAME_ART: Record<string, Art> = {
  "2048": Art2048,
  sudoku: ArtSudoku,
  minesweeper: ArtMines,
  chess: ArtChess,
  mahjong: ArtMahjong,
  battleship: ArtBattleship,
};
