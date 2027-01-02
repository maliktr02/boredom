import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const SUPPORTED_LANGUAGES = ["tr", "en"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const resources = {
  tr: {
    translation: {
      "app.name": "boredom",
      "home.tagline": "klasik zekâ ve tahta oyunları",
      "common.back": "Geri",
      "common.newGame": "Yeni oyun",
      "common.undo": "Geri al",
      "common.score": "Puan",
      "common.best": "Rekor",
      "common.soon": "Yakında",
      "common.gameOver": "Oyun bitti",
      "common.tryAgain": "Tekrar dene",
      "common.keepPlaying": "Oynamaya devam et",
      "common.settings": "Ayarlar",
      "common.theme": "Tema",
      "common.language": "Dil",
      "common.textSize": "Yazı",
      "common.motion": "Hareket",
      "common.sound": "Ses",
      "common.haptics": "Titreşim",
      "common.on": "Açık",
      "common.off": "Kapalı",
      "motion.system": "Sistem",
      "motion.full": "Tam",
      "motion.low": "Az",
      "textsize.s": "K",
      "textsize.m": "N",
      "textsize.l": "B",
      "textsize.xl": "EB",
      "theme.system": "Sistem",
      "theme.light": "Açık",
      "theme.dark": "Koyu",
      "game.2048": "2048",
      "game.2048.card": "2048",
      "game.2048.tagline": "kaydır, birleştir, ulaştır",
      "game.sudoku": "Sudoku",
      "game.sudoku.card": "Sudoku",
      "game.sudoku.tagline": "9x9 mantık",
      "game.minesweeper": "Mayın Tarlası",
      "game.minesweeper.card": "Mayın",
      "game.minesweeper.tagline": "bas, işaretle, aç",
      "game.chess": "Satranç",
      "game.chess.card": "Satranç",
      "game.chess.tagline": "çevrimdışı yapay zekâ",
      "game.2048.win": "{{value}} yapıldı!",
      "game.2048.over": "Hamle kalmadı",
      "tab.play": "Oyna",
      "tab.stats": "İstatistik",
      "tab.settings": "Ayarlar",
      "stats.plays": "Oyun",
      "stats.best": "Rekor",
      "stats.wins": "Zafer",
      "stats.empty": "Henüz veri yok — ilk oyununu oyna!",
    },
  },
  en: {
    translation: {
      "app.name": "boredom",
      "home.tagline": "classic board & mind games",
      "common.back": "Back",
      "common.newGame": "New game",
      "common.undo": "Undo",
      "common.score": "Score",
      "common.best": "Best",
      "common.soon": "Soon",
      "common.gameOver": "Game over",
      "common.tryAgain": "Try again",
      "common.keepPlaying": "Keep playing",
      "common.settings": "Settings",
      "common.theme": "Theme",
      "common.language": "Language",
      "common.textSize": "Text",
      "common.motion": "Motion",
      "common.sound": "Sound",
      "common.haptics": "Haptics",
      "common.on": "On",
      "common.off": "Off",
      "motion.system": "System",
      "motion.full": "Full",
      "motion.low": "Low",
      "textsize.s": "S",
      "textsize.m": "M",
      "textsize.l": "L",
      "textsize.xl": "XL",
      "theme.system": "System",
      "theme.light": "Light",
      "theme.dark": "Dark",
      "game.2048": "2048",
      "game.2048.card": "2048",
      "game.2048.tagline": "slide, merge, reach",
      "game.sudoku": "Sudoku",
      "game.sudoku.card": "Sudoku",
      "game.sudoku.tagline": "9x9 logic",
      "game.minesweeper": "Minesweeper",
      "game.minesweeper.card": "Mines",
      "game.minesweeper.tagline": "tap, flag, reveal",
      "game.chess": "Chess",
      "game.chess.card": "Chess",
      "game.chess.tagline": "offline AI",
      "game.2048.win": "{{value}} reached!",
      "game.2048.over": "No moves left",
      "tab.play": "Play",
      "tab.stats": "Stats",
      "tab.settings": "Settings",
      "stats.plays": "Games",
      "stats.best": "Best",
      "stats.wins": "Wins",
      "stats.empty": "No data yet — play your first game!",
    },
  },
} as const;

export function detectSystemLanguage(): Language {
  const nav = navigator.language.toLowerCase();
  return SUPPORTED_LANGUAGES.find((l) => nav.startsWith(l)) ?? "en";
}

export function initI18n(language: Language | "system" = "system") {
  void i18n.use(initReactI18next).init({
    resources,
    lng: language === "system" ? detectSystemLanguage() : language,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
  document.documentElement.lang = i18n.language;
}

export function setLanguage(lang: Language | "system") {
  // Must never run before initI18n() — i18next internals are undefined then.
  if (!i18n.isInitialized) return;
  void i18n.changeLanguage(lang === "system" ? detectSystemLanguage() : lang);
  document.documentElement.lang = i18n.language;
}

export default i18n;
