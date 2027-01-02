import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { LANGUAGES, isRtl, type Language } from "./languages";

export { LANGUAGES, isRtl };
export type { Language };
export const SUPPORTED_LANGUAGES = LANGUAGES.map((l) => l.code) as Language[];

// All packs are bundled (offline-first: no runtime fetching). ~30 KB gzipped
// total; loading them eagerly keeps start-up synchronous and file:// safe.
const packs = import.meta.glob<Record<string, string>>("../locales/*.json", {
  eager: true,
  import: "default",
});

const resources: Record<string, { translation: Record<string, string> }> = {};
for (const [path, dict] of Object.entries(packs)) {
  const code = path.match(/([^/]+)\.json$/)?.[1];
  if (code) resources[code] = { translation: dict };
}

/** Map a BCP-47 browser tag ("tr-TR", "pt-BR", …) to one of our codes. */
export function matchSystemLanguage(
  tags: readonly string[],
): Language | null {
  for (const tag of tags) {
    const t = tag.toLowerCase();
    const exact = LANGUAGES.find((l) =>
      l.matches?.some(
        (m) => m === t || t === m || t.startsWith(`${m}-`) || t.startsWith(`${m}_`),
      ),
    );
    if (exact) return exact.code as Language;
    // prefix fallback: "zh-TW" → zh-CN family, "de-AT" → de
    const prefix = LANGUAGES.find((l) =>
      l.matches?.some((m) => t.startsWith(m.slice(0, 2)) && m.length <= 2),
    );
    if (prefix) return prefix.code as Language;
  }
  return null;
}

export function resolveSystemLanguage(): Language {
  const tags = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return matchSystemLanguage(tags ?? ["en"]) ?? "en";
}

/** Apply direction + lang attributes; CSS uses logical properties, so
 *  flipping `dir` mirrors the whole UI. */
export function applyDirection(language: string) {
  document.documentElement.dir = isRtl(language) ? "rtl" : "ltr";
  document.documentElement.lang = language;
}

export function initI18n(language: Language | "system") {
  const lng = language === "system" ? resolveSystemLanguage() : language;
  void i18n.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: "en",
    returnNull: false,
    interpolation: { escapeValue: false },
  });
  applyDirection(lng);
}

/** Switch language at runtime (Settings screen). */
export function setLanguage(language: Language | "system") {
  const lng = language === "system" ? resolveSystemLanguage() : language;
  applyDirection(lng);
  void i18n.changeLanguage(lng);
}

export default i18n;
