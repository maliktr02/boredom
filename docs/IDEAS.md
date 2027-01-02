# Ideas menu

A curated backlog of what the offline puzzle/board-game space offers and what
boredom could adopt from it. Nothing here is a commitment; entries earn their
place the same way everything else does — small, offline, testable, and worth
shipping without ads or accounts.

## Game candidates

Inspired by well-known offline competitors; ordered roughly by fit.

| Idea | Seen in | Why it fits boredom |
| --- | --- | --- |
| Klondike / Spider / FreeCell solitaire | Microsoft Solitaire Collection | The archetypal offline time-killer; pure deck logic, trivially testable. |
| Reversi (Othello) | Othello by Anomia | Rules fit in one file; a weak-but-honest offline AI is easy to write. |
| Sliding puzzle (15-puzzle) | Numerosity, classic sets | One-file logic, satisfying shared-element animations already in place. |
| Nonogram (Picross) | Nonogram.com | Picture-per-solution art reuses the vector-art layer; strong "one more round" pull. |
| Dots and Boxes | Dots & Boxes Offline | Five-minute rounds; two-player locally, like chess. |
| Peg solitaire | Classic sets | Tiny ruleset, one board, good low-motion showcase. |
| Connect four | Connect 4 (offline) | Fast AI (minimax) with visible, explainable play. |
| Backgammon | Backgammon NL | True classic board game; dice + checkers, no network needed. |
| Mancala (Oware) | Mancala offline classics | Under-served, beautiful, and pure counting logic. |
| Checkers / English draughts | Checkers by Easy Brain Games | Pairs naturally with chess once the board layer exists. |
| KenKen / Kendoku | KenKen official | Arithmetic sibling of sudoku; reuses the grid UX. |
| Kakuro | Kakuro by Chisolm | Same grid DNA as sudoku; needs a small offline word/sum table. |
| Lights Out | Classic sets | Five-by-five algebra; a perfect tiny puzzle interlude. |
| Xiangqi (Chinese chess) | Chinese Chess: play online | Large audience, same engine skeleton as chess. |
| Tic-tac-toe → Ultimate edition | various | The smallest possible first game; useful for onboarding. |

## Feature ideas borrowed from competitors

- **Daily puzzle** (Sudoku.com): one seeded board per calendar day, stored
  locally — still fully offline.
- **Streaks and gentle stats** (Duolingo-style, applied to plays only):
  the stats tab already keeps score; a streak is a natural, local addition.
- **Haptics as texture** (Apple Games conventions): heavier taps on merge,
  soft tick on undo — the audio recipe bank already models this per event.
- **Tablet two-column layout** (Chess.com): two-pane home on wide screens.
- **One-handed mode** (Sudoku.com): bottom-anchored number pad.
- **Color-blind-safe dice/piece palettes** (Microsoft Solitaire options).

## Explicitly not on the menu

Leaderboards, clouds, accounts, daily-login ads, "energy" systems, F2P
currency, and anything else that needs the `INTERNET` permission.
