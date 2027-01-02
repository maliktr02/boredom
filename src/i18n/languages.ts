/**
 * The language registry, derived from the repo-root `diller.txt`.
 * Codes are i18next/i15n style; `native` is the language's own name
 * (shown un-translated in the picker, as is convention).
 */
export interface LanguageDef {
  readonly code: string;
  readonly native: string;
  readonly rtl?: boolean;
  /** BCP-47 tags (navigator.language) that map to this code */
  readonly matches?: readonly string[];
}

export const LANGUAGES = [
  { code: "en", native: "English", matches: ["en"] },
  { code: "tr", native: "Türkçe", matches: ["tr"] },
  { code: "es", native: "Español", matches: ["es"] },
  { code: "de", native: "Deutsch", matches: ["de"] },
  { code: "pt-BR", native: "Português (BR)", matches: ["pt-br", "pt"] },
  { code: "ru", native: "Русский", matches: ["ru"] },
  { code: "fr", native: "Français", matches: ["fr"] },
  { code: "pl", native: "Polski", matches: ["pl"] },
  { code: "zh-CN", native: "中文（简体）", matches: ["zh-cn", "zh-hans", "zh"] },
  { code: "it", native: "Italiano", matches: ["it"] },
  { code: "nl", native: "Nederlands", matches: ["nl"] },
  { code: "uk", native: "Українська", matches: ["uk"] },
  { code: "ko", native: "한국어", matches: ["ko"] },
  { code: "ja", native: "日本語", matches: ["ja"] },
  { code: "id", native: "Bahasa Indonesia", matches: ["id"] },
  { code: "vi", native: "Tiếng Việt", matches: ["vi"] },
  { code: "cs", native: "Čeština", matches: ["cs"] },
  { code: "hu", native: "Magyar", matches: ["hu"] },
  { code: "sv", native: "Svenska", matches: ["sv"] },
  { code: "da", native: "Dansk", matches: ["da"] },
  { code: "nb", native: "Norsk bokmål", matches: ["nb", "no", "nn"] },
  { code: "fi", native: "Suomi", matches: ["fi"] },
  { code: "ro", native: "Română", matches: ["ro"] },
  { code: "el", native: "Ελληνικά", matches: ["el"] },
  { code: "ar", native: "العربية", rtl: true, matches: ["ar"] },
  { code: "fa", native: "فارسی", rtl: true, matches: ["fa"] },
  { code: "th", native: "ไทย", matches: ["th"] },
  { code: "hi", native: "हिन्दी", matches: ["hi"] },
  { code: "bg", native: "Български", matches: ["bg"] },
  { code: "hr", native: "Hrvatski", matches: ["hr"] },
  { code: "he", native: "עברית", rtl: true, matches: ["he"] },
  { code: "az", native: "Azərbaycanca", matches: ["az"] },
  { code: "uz", native: "Oʻzbekcha", matches: ["uz"] },
  { code: "kk", native: "Қазақша", matches: ["kk"] },
  { code: "ur", native: "اردو", rtl: true, matches: ["ur"] },
  { code: "bn", native: "বাংলা", matches: ["bn"] },
  { code: "ta", native: "தமிழ்", matches: ["ta"] },
  { code: "ca", native: "Català", matches: ["ca"] },
  { code: "eu", native: "Euskara", matches: ["eu"] },
] as const satisfies readonly LanguageDef[];

export type Language = (typeof LANGUAGES)[number]["code"];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code) as Language[];

export function isRtl(language: string): boolean {
  return LANGUAGES.some((l) => l.code === language && "rtl" in l && l.rtl);
}
