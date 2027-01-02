import { useTranslation } from "react-i18next";
import { sfx } from "../platform/sfx";
import {
  useSettings,
  type MotionMode,
  type TextSize,
  type ThemeMode,
} from "../state/settings";
import { LANGUAGES, type Language } from "../i18n";
import { BackupCard } from "./BackupCard";
import { VERSION_LABEL } from "./About";

export function Settings({ onOpenAbout }: { onOpenAbout: () => void }) {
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
    <div className="app with-tabbar screen">
      <header className="header">
        <h1>{t("tab.settings")}</h1>
      </header>

      <div className="settings-card">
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

        <div className="settings-row language-row">
          <span className="label">{t("common.language")}</span>
          <div className="language-grid" role="group">
            <button
              className="language-chip"
              aria-pressed={language === "system"}
              onClick={() => setLanguage("system")}
            >
              {t("theme.system")}
            </button>
            {LANGUAGES.map(({ code, native }) => (
              <button
                key={code}
                className="language-chip"
                aria-pressed={language === code}
                onClick={() => setLanguage(code as Language)}
              >
                {native}
              </button>
            ))}
          </div>
        </div>
      </div>

      <BackupCard />

      <button className="about-entry card" onClick={onOpenAbout}>
        <span className="about-mark">
          <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z" />
          </svg>
        </span>
        <span className="name">{t("about.title")}</span>
        <span className="spacer" />
        <span className="muted">MIT · {VERSION_LABEL}</span>
        <span className="chevron">
          <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
            <path d="M8.6 4.6 16 12l-7.4 7.4L10 20.8 18.8 12 10 3.2z" />
          </svg>
        </span>
      </button>
    </div>
  );
}
