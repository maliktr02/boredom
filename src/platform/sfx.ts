/**
 * sfx — single entry point for gameplay feedback (item 18 policy):
 * every sound and haptic maps to one game event; gated by user settings;
 * silent when the corresponding toggle is off.
 */
import { playSfx, type SfxName, type SfxOptions } from "./audio";
import { useSettings } from "../state/settings";

export function sfx(name: SfxName, opts?: SfxOptions) {
  if (useSettings.getState().sound) playSfx(name, opts);
}

export function haptic(pattern: number | number[] = 10) {
  if (useSettings.getState().haptics) navigator.vibrate?.(pattern);
}
