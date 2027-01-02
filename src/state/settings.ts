import i18n from "../i18n";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setLanguage, type Language } from "../i18n";

export type ThemeMode = "system" | "light" | "dark";
export type TextSize = "s" | "m" | "l" | "xl";
const TEXT_SCALE: Record<TextSize, number> = { s: 0.85, m: 1, l: 1.15, xl: 1.3 };

interface SettingsState {
  theme: ThemeMode;
  language: Language | "system";
  textSize: TextSize;
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: Language | "system") => void;
  setTextSize: (size: TextSize) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      language: "system",
      textSize: "m",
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

// Follow OS theme changes live while in "system" mode.
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (useSettings.getState().theme === "system") applyTheme();
  });

/** Small helper to translate strings outside of React components. */
export function t(key: string, options?: Record<string, unknown>) {
  return i18n.t(key, { ...options });
}
