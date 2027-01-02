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

/** Illustration per game key (matches the `game.<id>` i18n prefix). */
export const GAME_ART: Record<string, Art> = {
  "2048": Art2048,
  sudoku: ArtSudoku,
  minesweeper: ArtMines,
  chess: ArtChess,
};
