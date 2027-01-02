import i18n from "../i18n";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setLanguage, type Language } from "../i18n";

export type ThemeMode = "system" | "light" | "dark" | "special";
export type TextSize = "s" | "m" | "l" | "xl";
export type MotionMode = "system" | "full" | "low";
/** Accent palettes — chosen for color-psychology coverage and WCAG-safe
 *  contrast on both paper and ink backgrounds (see global.css tokens). */
export type AccentMode = "teal" | "blue" | "violet" | "green" | "amber" | "rose";
const TEXT_SCALE: Record<TextSize, number> = { s: 0.85, m: 1, l: 1.15, xl: 1.3 };

interface SettingsState {
  theme: ThemeMode;
  accent: AccentMode;
  language: Language | "system";
  textSize: TextSize;
  motion: MotionMode;
  sound: boolean;
  haptics: boolean;
  welcomeSeen: boolean;
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentMode) => void;
  setLanguage: (language: Language | "system") => void;
  setTextSize: (size: TextSize) => void;
  setMotion: (motion: MotionMode) => void;
  setSound: (sound: boolean) => void;
  setHaptics: (haptics: boolean) => void;
  setWelcomeSeen: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      accent: "teal",
      language: "system",
      textSize: "m",
      motion: "system",
      sound: true,
      haptics: true,
      welcomeSeen: false,
      setTheme: (theme) => {
        set({ theme });
        applyTheme();
      },
      setAccent: (accent) => {
        set({ accent });
        applyAccent();
      },
      setLanguage: (language) => {
        set({ language });
        setLanguage(language);
      },
      setTextSize: (textSize) => {
        set({ textSize });
        applyTextSize();
      },
      setMotion: (motion) => {
        set({ motion });
        applyMotion();
      },
      setSound: (sound) => set({ sound }),
      setHaptics: (haptics) => set({ haptics }),
      setWelcomeSeen: () => set({ welcomeSeen: true }),
    }),
    { name: "boredom.settings" },
  ),
);

export function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") return mode;
  // "special" is dark with an AMOLED token override; "system" asks the OS
  if (mode === "special") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function applyTheme() {
  const mode = useSettings.getState().theme;
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  if (mode === "special") root.dataset.variant = "amoled";
  else delete root.dataset.variant;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta)
    meta.setAttribute(
      "content",
      resolved === "dark" ? (mode === "special" ? "#000000" : "#1e2126") : "#e7e2d8",
    );
}

export function applyTextSize() {
  document.documentElement.style.setProperty(
    "--text-scale",
    String(TEXT_SCALE[useSettings.getState().textSize]),
  );
}

/** Paint the chosen accent palette (teal is the built-in default, so the
 *  attribute is dropped for it). Orthogonal to theme/variant. */
export function applyAccent() {
  const root = document.documentElement;
  const accent = useSettings.getState().accent;
  if (accent === "teal") delete root.dataset.accent;
  else root.dataset.accent = accent;
}

/** Resolve the effective motion level ("full" | "low"). */
export function resolveMotion(): "full" | "low" {
  const mode = useSettings.getState().motion;
  if (mode !== "system") return mode;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "low"
    : "full";
}

export function applyMotion() {
  document.documentElement.dataset.motion = resolveMotion();
}

/** Cheap check for game code (no React): skip confetti/FLIP when low. */
export function motionIsLow() {
  return resolveMotion() === "low";
}

// Follow OS theme changes live while in "system" mode.
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (useSettings.getState().theme === "system") applyTheme();
  });

window
  .matchMedia("(prefers-reduced-motion: reduce)")
  .addEventListener("change", () => {
    if (useSettings.getState().motion === "system") applyMotion();
  });

/** Small helper to translate strings outside of React components. */
export function t(key: string, options?: Record<string, unknown>) {
  return i18n.t(key, { ...options });
}
