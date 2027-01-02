import { useTranslation } from "react-i18next";
import type { GameId, TransitionOrigin } from "../App";
import { Logo } from "../assets/Logo";
import { sfx } from "../platform/sfx";
import {
  useSettings,
  type MotionMode,
  type TextSize,
  type ThemeMode,
} from "../state/settings";
import { SUPPORTED_LANGUAGES, type Language } from "../i18n";

const UPCOMING = ["sudoku", "minesweeper", "chess"] as const;

interface Props {
  onOpen: (game: GameId, origin: DOMRect | null) => void;
}

export function Home({ onOpen }: Props) {
  const { t } = useTranslation();
  const {
    theme,
    setTheme,
    language,
    setLanguage,
    textSize,
    setTextSize,
    motion,
    setMotion,
    sound,
    setSound,
    haptics,
    setHaptics,
  } = useSettings();

  return (
    <div className="app">
      <header className="header">
        <div>
          <Logo variant="wordmark" className="logo" />
          <div className="tagline">{t("home.tagline")}</div>
        </div>
      </header>

      <main className="game-grid">
        <button
          className="game-card"
          style={{ animationDelay: "0ms" }}
          onClick={(e) => {
            sfx("tap");
            onOpen("2048", e.currentTarget.getBoundingClientRect());
          }}
        >
          <span className="name">{t("game.2048")}</span>
          <span className="tagline">{t("game.2048.tagline")}</span>
        </button>

        {UPCOMING.map((key, i) => (
          <button
            key={key}
            className="game-card soon"
            disabled
            style={{ animationDelay: `${(i + 1) * 40}ms` }}
          >
            <span className="name">{t(`game.${key}`)}</span>
            <span className="tagline">{t(`game.${key}.tagline`)}</span>
            <span className="badge">{t("common.soon")}</span>
          </button>
        ))}
      </main>

      <footer style={{ marginTop: "2rem", display: "grid", gap: "0.6rem" }}>
        <div className="settings-row">
          <span className="label">{t("common.theme")}</span>
          <div className="segmented" role="group">
            {(["system", "light", "dark"] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                aria-pressed={theme === mode}
                onClick={() => setTheme(mode)}
              >
                {t(`theme.${mode}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <span className="label">{t("common.textSize")}</span>
          <div className="segmented" role="group">
            {(["s", "m", "l", "xl"] as TextSize[]).map((size) => (
              <button
                key={size}
                aria-pressed={textSize === size}
                onClick={() => setTextSize(size)}
              >
                {t(`textsize.${size}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <span className="label">{t("common.motion")}</span>
          <div className="segmented" role="group">
            {(["system", "full", "low"] as MotionMode[]).map((mode) => (
              <button
                key={mode}
                aria-pressed={motion === mode}
                onClick={() => setMotion(mode)}
              >
                {t(`motion.${mode}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <span className="label">{t("common.sound")}</span>
          <div className="segmented" role="group">
            {[true, false].map((on) => (
              <button
                key={String(on)}
                aria-pressed={sound === on}
                onClick={() => {
                  setSound(on);
                  if (on) sfx("tap");
                }}
              >
                {t(on ? "common.on" : "common.off")}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <span className="label">{t("common.haptics")}</span>
          <div className="segmented" role="group">
            {[true, false].map((on) => (
              <button
                key={String(on)}
                aria-pressed={haptics === on}
                onClick={() => setHaptics(on)}
              >
                {t(on ? "common.on" : "common.off")}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <span className="label">{t("common.language")}</span>
          <div className="segmented" role="group">
            {SUPPORTED_LANGUAGES.map((lang: Language) => (
              <button
                key={lang}
                aria-pressed={language === lang}
                onClick={() => setLanguage(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

// re-exported so App can keep a single import source for the type
export type { TransitionOrigin };
