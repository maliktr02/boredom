import { useEffect, useState, type CSSProperties } from "react";
import {
  LOGO_BASELINE_Y,
  LOGO_GLYPHS,
  LOGO_SCALE,
  LOGO_TX,
  LOGO_WORDMARK_VIEWBOX,
} from "../assets/logo-data";
import { motionIsLow } from "../state/settings";

/**
 * Branded loading screen: the wordmark is stroke-drawn glyph by glyph, then
 * flooded with ink (CSS keyframes in global.css). Low-motion users get a
 * brief static logo. Hand-off from the native splash is seamless because
 * both use the same paper background.
 */
export function BootSplash({ onDone }: { onDone: () => void }) {
  const low = motionIsLow();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const total = low ? 500 : 1450;
    const leave = setTimeout(() => setLeaving(true), total - 300);
    const done = setTimeout(onDone, total);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={"boot-splash" + (leaving ? " leaving" : "")}
      aria-hidden="true"
    >
      <svg
        viewBox={LOGO_WORDMARK_VIEWBOX}
        className="boot-logo"
        style={{ overflow: "visible" }}
      >
        <g fill="currentColor">
          {LOGO_GLYPHS.map((g, i) => (
            <path
              key={i}
              d={g.d}
              pathLength={1}
              vectorEffect="non-scaling-stroke"
              transform={`translate(${g.x * LOGO_SCALE + LOGO_TX}, ${LOGO_BASELINE_Y}) scale(${LOGO_SCALE})`}
              style={{ "--i": i } as CSSProperties}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
