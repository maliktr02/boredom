import i18n from "../i18n";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setLanguage, type Language } from "../i18n";

export type ThemeMode = "system" | "light" | "dark";
export type TextSize = "s" | "m" | "l" | "xl";
export type MotionMode = "system" | "full" | "low";
const TEXT_SCALE: Record<TextSize, number> = { s: 0.85, m: 1, l: 1.15, xl: 1.3 };

interface SettingsState {
  theme: ThemeMode;
  language: Language | "system";
  textSize: TextSize;
  motion: MotionMode;
  sound: boolean;
  haptics: boolean;
  welcomeSeen: boolean;
  setTheme: (theme: ThemeMode) => void;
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
  if (mode !== "system") return mode;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function applyTheme() {
  const resolved = resolveTheme(useSettings.getState().theme);
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta)
    meta.setAttribute("content", resolved === "dark" ? "#1e2126" : "#e7e2d8");
}

export function applyTextSize() {
  document.documentElement.style.setProperty(
    "--text-scale",
    String(TEXT_SCALE[useSettings.getState().textSize]),
  );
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
