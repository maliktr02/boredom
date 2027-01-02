/**
 * Hand-rolled spring motion helpers on top of Web Animations.
 *
 * A critically-under-damped spring is integrated once per call and baked
 * into WAAPI keyframes, so playback runs on the compositor with zero JS
 * per frame and zero dependencies. Everything silently no-ops (returns
 * null) in low-motion mode — callers must handle that.
 */
import { motionIsLow } from "../state/settings";

export interface SpringConfig {
  /** higher = snappier */
  stiffness?: number;
  /** lower = bouncier */
  damping?: number;
  /** settle tolerance, in spring units */
  rest?: number;
}

/**
 * Integrate a unit spring (0 → 1) and return overshooting sample values.
 * Returns { values, duration(ms) } ready to map into keyframes.
 */
export function springValues(
  from: number,
  to: number,
  { stiffness = 170, damping = 16, rest = 0.003 }: SpringConfig = {},
): { values: number[]; duration: number } {
  const dt = 1 / 60;
  let x = from;
  let v = 0;
  const values = [x];
  const target = to;
  for (let step = 0; step < 240; step++) {
    const a = -stiffness * (x - target) - damping * v;
    v += a * dt;
    x += v * dt;
    values.push(x);
    if (Math.abs(x - target) < rest && Math.abs(v) < rest * 10) break;
  }
  values[values.length - 1] = target;
  return { values, duration: values.length * dt * 1000 };
}

/**
 * Animate `el` through a spring by mapping each sampled unit value to a
 * keyframe via `frame` (e.g. v => ({ transform: `scale(${v})` })).
 * In low-motion mode nothing animates and null is returned.
 */
export function animateSpring(
  el: Element,
  frame: (value: number) => Keyframe,
  config: SpringConfig = {},
): Animation | null {
  if (motionIsLow()) return null;
  const { values, duration } = springValues(0, 1, config);
  const keyframes = values.map((v) => frame(v));
  return el.animate(keyframes, {
    duration,
    easing: "linear", // overshoot already lives in the samples
    fill: "none",
  });
}

/** Direction-aware +28 → 0 px slide used when switching tabs. */
export function animateSlideIn(
  el: Element,
  direction: -1 | 0 | 1,
  rtl = false,
): Animation | null {
  if (motionIsLow() || direction === 0) return null;
  const sign = (rtl ? -direction : direction) || 1;
  return el.animate(
    [
      { opacity: 0, transform: `translateX(${sign * 28}px)` },
      { opacity: 1, transform: "translateX(0)" },
    ],
    { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
}
