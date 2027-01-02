import { useTranslation } from "react-i18next";
import { sfx } from "../platform/sfx";
import {
  useSettings,
  type MotionMode,
  type TextSize,
  type ThemeMode,
} from "../state/settings";
import { SUPPORTED_LANGUAGES, type Language } from "../i18n";

export function Settings() {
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
      </div>
    </div>
  );
}
