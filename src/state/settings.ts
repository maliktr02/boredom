import i18n from "../i18n";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { detectSystemLanguage, setLanguage, type Language } from "../i18n";

export type ThemeMode = "system" | "light" | "dark";

interface SettingsState {
  theme: ThemeMode;
  language: Language | "system";
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: Language | "system") => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      language: "system",
      setTheme: (theme) => {
        set({ theme });
        applyTheme();
      },
      setLanguage: (language) => {
        set({ language });
        setLanguage(language);
      },
    }),
    { name: "boredom.settings" },
  ),
);

/** Called once at startup, before React renders. */
export function initSettings() {
  const { theme, language } = useSettings.getState();
  void theme; // persisted value is applied by applyTheme()
  setLanguage(language === "system" ? detectSystemLanguage() : language);
}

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
  if (meta) meta.setAttribute("content", resolved === "dark" ? "#24282e" : "#e7e2d8");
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
