import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { useGame2048 } from "./store";
import type { Direction, Tile } from "./logic";
import { motionIsLow } from "../../state/settings";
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

/** Absolutely positioned tile; row/col drive a transform so moves slide. */
function TileView({ tile, dead = false }: { tile: Tile; dead?: boolean }) {
  const cls =
    "tile-el" +
    (tile.spawned ? " spawned" : "") +
    (tile.merged ? " merged" : "") +
    (dead ? " dead" : "");
  return (
    <div
      className={cls}
      data-val={tile.value}
      style={{ "--row": tile.row, "--col": tile.col } as CSSProperties}
      aria-hidden={dead}
    >
      <span className="tile-face">{tile.value}</span>
    </div>
  );
}

/** Teal ink confetti burst on the win overlay — canvas, no assets. */
function InkConfetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const css = getComputedStyle(document.documentElement);
    const teal = css.getPropertyValue("--accent").trim() || "#2f6f6a";
    const ink = css.getPropertyValue("--fg").trim() || "#24282e";
    const parts = Array.from({ length: 90 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.4,
      y: H * 0.42,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 9 - 3,
      w: 4 + Math.random() * 6,
      h: 3 + Math.random() * 5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: Math.random() < 0.6 ? teal : ink,
    }));

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = now - t0;
      const fade = t < 1500 ? 1 : Math.max(0, 1 - (t - 1500) / 600);
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.r += p.vr;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (fade > 0) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="ink-confetti" aria-hidden="true" />;
}

export function TwentyFortyEight() {
  const { t } = useTranslation();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const tiles = useGame2048((s) => s.tiles);
  const dead = useGame2048((s) => s.dead);
  const score = useGame2048((s) => s.score);
  const best = useGame2048((s) => s.best);
  const status = useGame2048((s) => s.status);
  const previous = useGame2048((s) => s.previous);
  const doMove = useGame2048((s) => s.move);
  const undo = useGame2048((s) => s.undo);
  const newGame = useGame2048((s) => s.newGame);
  const keepPlaying = useGame2048((s) => s.keepPlaying);

  // floating "+N" when the score grows
  const [gain, setGain] = useState<{ id: number; amount: number } | null>(null);
  const prevScore = useRef(score);
  useEffect(() => {
    const delta = score - prevScore.current;
    prevScore.current = score;
    if (delta <= 0) return;
    const id = Date.now();
    setGain({ id, amount: delta });
    const timer = setTimeout(
      () => setGain((g) => (g && g.id === id ? null : g)),
      700,
    );
    return () => clearTimeout(timer);
  }, [score]);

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

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;
    doMove(
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? "right"
          : "left"
        : dy > 0
          ? "down"
          : "up",
    );
  };

  return (
    <div className="g2048">
      <div className="game-toolbar">
        <span className="stat">
          <span className="label">{t("common.score")}</span>
          <span className="value" key={score}>
            {score}
          </span>
          {gain && (
            <span className="score-gain" key={gain.id}>
              +{gain.amount}
            </span>
          )}
        </span>
        <span className="stat">
          <span className="label">{t("common.best")}</span>
          <span className="value">{best}</span>
        </span>
        <span className="spacer" />
        <button onClick={undo} disabled={!previous} aria-label={t("common.undo")}>
          <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
            <path d="M12.5 8V4.5L6 9l6.5 4.5V11a5 5 0 1 1-5 5H5.5a7 7 0 1 0 7-8z" />
          </svg>
        </button>
        <button onClick={newGame} aria-label={t("common.newGame")}>
          <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </svg>
        </button>
      </div>

      <div
        className="board"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={onTouchEnd}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="cells" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} className="cell" />
          ))}
        </div>

        <div className="tiles" role="img" aria-label={`${t("app.name")} 2048`}>
          {dead.map((t) => (
            <TileView key={`d${t.id}`} tile={t} dead />
          ))}
          {tiles.map((t) => (
            <TileView key={t.id} tile={t} />
          ))}
        </div>

        {status === "won" && !motionIsLow() && <InkConfetti />}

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
