import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { useMinesweeper } from "./store";
import { FLAGGED, REVEALED, SIZES, flagsUsed } from "./logic";
import {
  IconButton,
  IconBomb,
  IconFlag,
  IconPlus,
  IconTimer,
} from "../../ui/Icons";
import { motionIsLow } from "../../state/settings";
import "./minesweeper.css";

const LONG_PRESS_MS = 450;

const fmt = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s}`;

export function Minesweeper() {
  const { t } = useTranslation();
  const sizeIdx = useMinesweeper((s) => s.sizeIdx);
  const board = useMinesweeper((s) => s.board);
  const started = useMinesweeper((s) => s.started);
  const status = useMinesweeper((s) => s.status);
  const elapsed = useMinesweeper((s) => s.elapsed);
  const wrong = useMinesweeper((s) => s.wrong);
  const openFx = useMinesweeper((s) => s.openFx);
  const best = useMinesweeper((s) => s.best);
  const setSize = useMinesweeper((s) => s.setSize);
  const tap = useMinesweeper((s) => s.tap);
  const flag = useMinesweeper((s) => s.flag);
  const tick = useMinesweeper((s) => s.tick);
  const newGame = useMinesweeper((s) => s.newGame);

  const [flagMode, setFlagMode] = useState(false);

  // one-second clock; the store ignores ticks before the first reveal
  useEffect(() => {
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [tick]);

  // Long-press flags; a short press (or click/Enter) does the primary action.
  // The browser still fires `click` after a long press, so the moment the
  // hold fires we open a small suppression window for the trailing click.
  const press = useRef<{ i: number; timer: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const startPress = (i: number, flagIt: () => void) => {
    endPress();
    const timer = window.setTimeout(() => {
      if (press.current?.i === i) {
        press.current = null;
        suppressClickUntil.current = performance.now() + 600;
        flagIt();
      }
    }, LONG_PRESS_MS);
    press.current = { i, timer };
  };
  const endPress = () => {
    const p = press.current;
    press.current = null;
    if (p) clearTimeout(p.timer);
  };
  const clickCell = (i: number) => {
    if (performance.now() < suppressClickUntil.current) return;
    if (flagMode) flag(i);
    else tap(i);
  };

  const { size, mines } = SIZES[sizeIdx];
  const minesLeft = mines - flagsUsed(board);
  const wrongSet = new Set(wrong);
  const fxSet = new Set(openFx);
  const boomAt = board.cells.findIndex(
    (c, j) => c === REVEALED && board.mines[j] === 1 && status === "lost",
  );

  return (
    <div className="ms">
      <div className="game-toolbar">
        <span className="stat">
          <span className="label">
            <IconBomb />
          </span>
          <span className="value">{minesLeft}</span>
        </span>
        <span className="stat">
          <span className="label">
            <IconTimer />
          </span>
          <span className="value">{fmt(elapsed)}</span>
        </span>
        {best[sizeIdx] > 0 && (
          <span className="stat">
            <span className="label">{t("common.best")}</span>
            <span className="value">{fmt(best[sizeIdx])}</span>
          </span>
        )}
        <span className="spacer" />
        <IconButton
          label={t("game.minesweeper.flagHint")}
          active={flagMode}
          onClick={() => setFlagMode((m) => !m)}
        >
          <IconFlag />
        </IconButton>
        <IconButton label={t("common.newGame")} onClick={newGame}>
          <IconPlus />
        </IconButton>
      </div>

      <div className="segmented ms-sizes" role="group" aria-label={t("game.minesweeper")}>
        {SIZES.map((s, i) => (
          <button
            key={s.size}
            aria-pressed={i === sizeIdx}
            disabled={started && status === "playing"}
            onClick={() => setSize(i)}
          >
            {s.size}×{s.size}
          </button>
        ))}
      </div>

      <p className="ms-hint" aria-hidden={!started}>
        {t("game.minesweeper.flagHint")}
      </p>

      <div
        className={"ms-board" + (status === "lost" ? " lost" : "")}
        style={{ "--n": size } as CSSProperties}
        onContextMenu={(e) => e.preventDefault()}
      >
        {board.cells.map((c, i) => {
          const isBoom = i === boomAt;
          const mine = board.mines[i] === 1;
          const pop = fxSet.has(i) && !motionIsLow();
          const cls =
            "ms-cell" +
            (c === REVEALED ? " open" : "") +
            (pop ? " pop" : "") +
            (isBoom ? " boom" : "") +
            (c === FLAGGED && wrongSet.has(i) ? " wrong" : "");
          return (
            <button
              key={i}
              className={cls}
              data-n={c === REVEALED && !mine ? board.adj[i] : undefined}
              onPointerDown={() => startPress(i, () => flag(i))}
              onPointerUp={endPress}
              onPointerLeave={endPress}
              onPointerCancel={endPress}
              onClick={() => clickCell(i)}
            >
              {c === FLAGGED && <IconFlag />}
              {c === REVEALED && mine && <IconBomb />}
              {c === REVEALED && !mine && board.adj[i] > 0 && (
                <span className="ms-n">{board.adj[i]}</span>
              )}
            </button>
          );
        })}

        {status !== "playing" && (
          <div className="overlay">
            <p>
              {status === "won"
                ? t("game.minesweeper.win")
                : t("common.gameOver")}
            </p>
            <div className="overlay-actions">
              <button onClick={newGame}>{t("common.tryAgain")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
