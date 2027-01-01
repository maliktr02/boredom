import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useGame2048 } from "./store";
import { platform } from "../../platform/bridge";
import type { Direction } from "./logic";
import "./2048.css";

const KEY_TO_DIR: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

const SWIPE_THRESHOLD = 24;

export function TwentyFortyEight() {
  const { t } = useTranslation();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const grid = useGame2048((s) => s.grid);
  const score = useGame2048((s) => s.score);
  const best = useGame2048((s) => s.best);
  const status = useGame2048((s) => s.status);
  const previous = useGame2048((s) => s.previous);
  const mergedCells = useGame2048((s) => s.lastMove.mergedCells);
  const doMove = useGame2048((s) => s.move);
  const undo = useGame2048((s) => s.undo);
  const newGame = useGame2048((s) => s.newGame);
  const keepPlaying = useGame2048((s) => s.keepPlaying);

  // Keyboard: arrows + WASD (desktop).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dir = KEY_TO_DIR[e.key] ?? KEY_TO_DIR[e.key.toLowerCase()];
      if (!dir) return;
      e.preventDefault();
      doMove(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doMove]);

  const applyDir = (dir: Direction) => {
    const before = useGame2048.getState().score;
    doMove(dir);
    if (useGame2048.getState().score > before) platform.haptic();
  };

  return (
    <div className="g2048">
      <div className="game-toolbar">
        <span className="stat">
          <span className="label">{t("common.score")}</span>
          <span className="value" key={score}>
            {score}
          </span>
        </span>
        <span className="stat">
          <span className="label">{t("common.best")}</span>
          <span className="value">{best}</span>
        </span>
        <span className="spacer" />
        <button onClick={undo} disabled={!previous}>
          ↺ {t("common.undo")}
        </button>
        <button onClick={newGame}>{t("common.newGame")}</button>
      </div>

      <div
        className="board"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;
          applyDir(
            Math.abs(dx) > Math.abs(dy)
              ? dx > 0
                ? "right"
                : "left"
              : dy > 0
                ? "down"
                : "up",
          );
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {grid.map((value, i) => (
          <div
            key={i}
            className={
              "cell" +
              (value ? " filled" : "") +
              (mergedCells.has(i) ? " merged" : "")
            }
            data-val={value > 0 ? value : undefined}
          >
            {value > 0 && (
              <span className="tile" key={`${i}-${value}`}>
                {value}
              </span>
            )}
          </div>
        ))}

        {status !== "playing" && (
          <div className="overlay">
            <p>
              {status === "won"
                ? t("game.2048.win", { value: 2048 })
                : t("game.2048.over")}
            </p>
            <div className="overlay-actions">
              {status === "won" && (
                <button onClick={keepPlaying}>
                  {t("common.keepPlaying")}
                </button>
              )}
              <button onClick={newGame}>{t("common.tryAgain")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
