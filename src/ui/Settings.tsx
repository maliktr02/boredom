import { useTranslation } from "react-i18next";
import { sfx } from "../platform/sfx";
import {
  useSettings,
  type AccentMode,
  type MotionMode,
  type TextSize,
  type ThemeMode,
} from "../state/settings";
import { LANGUAGES, type Language } from "../i18n";
import { BackupCard } from "./BackupCard";
import { IconChevronLeft, IconChevronRight } from "./Icons";

export type AboutSection = "licenses" | "source" | "version" | "devs";

const THEMES: ThemeMode[] = ["system", "light", "dark", "special"];
const ACCENTS: AccentMode[] = [
  "teal",
  "blue",
  "violet",
  "green",
  "amber",
  "rose",
];
const MOTIONS: MotionMode[] = ["system", "full", "low"];
const SIZES: TextSize[] = ["s", "m", "l", "xl"];

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <button
      className="toggle"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => {
        onChange(!on);
        sfx("tap");
      }}
    />
  );
}

export function Settings({
  onOpenAbout,
}: {
  onOpenAbout: (section?: AboutSection) => void;
}) {
  const { t } = useTranslation();
  const {
    theme,
    setTheme,
    accent,
    setAccent,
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

  // < label > stepper walks: system → each language → system …
  const options: (Language | "system")[] = [
    "system",
    ...LANGUAGES.map((l) => l.code),
  ];
  const current = Math.max(0, options.indexOf(language));
  const nameOf = (code: Language | "system") =>
    code === "system"
      ? t("theme.system")
      : (LANGUAGES.find((l) => l.code === code)?.native ?? code);
  const step = (dir: 1 | -1) => {
    const next = options[(current + dir + options.length) % options.length];
    sfx("tap");
    setLanguage(next);
  };

  return (
    <div className="app with-tabbar screen">
      <h1 className="screen-title">{t("tab.settings")}</h1>

      <div className="settings-list">
        <div className="set-card">
          <span className="label">{t("common.theme")}</span>
          <span className="grow circle-row">
            {THEMES.map((mode) => (
              <button
                key={mode}
                className="circle-option"
                aria-pressed={theme === mode}
                onClick={() => {
                  sfx("tap");
                  setTheme(mode);
                }}
              >
                {t(`theme.${mode}`)}
              </button>
            ))}
          </span>
        </div>

        <div className="set-card">
          <span className="label">{t("common.colors")}</span>
          <span className="grow color-row" dir="ltr">
            {ACCENTS.map((mode) => (
              <button
                key={mode}
                className="swatch"
                data-swatch={mode}
                aria-pressed={accent === mode}
                aria-label={t(`color.${mode}`)}
                title={t(`color.${mode}`)}
                onClick={() => {
                  sfx("tap");
                  setAccent(mode);
                }}
              />
            ))}
          </span>
        </div>

        <div className="set-card">
          <span className="label">{t("common.language")}</span>
          {/* dir=ltr pins the buttons physically: ◀ prev always left, ▶ next
              always right — RTL languages must not swap them */}
          <span className="grow">
            <span className="lang-stepper" dir="ltr">
              <button
                className="stepper-btn"
                onClick={() => step(-1)}
                aria-label={t("common.prev")}
              >
                <IconChevronLeft />
              </button>
              <span className="lang-name" dir="auto">
                {nameOf(options[current])}
              </span>
              <button
                className="stepper-btn"
                onClick={() => step(1)}
                aria-label={t("common.next")}
              >
                <IconChevronRight />
              </button>
            </span>
          </span>
        </div>

        <div className="mini-grid">
          <div className="opt-card">
            <span className="label">{t("common.sound")}</span>
            <span className="grow">
              <Toggle
                on={sound}
                onChange={setSound}
                label={t("common.sound")}
              />
            </span>
          </div>

          <div className="opt-card">
            <span className="label">{t("common.motion")}</span>
            <span className="grow">
              <span className="segmented" role="group">
                {MOTIONS.map((mode) => (
                  <button
                    key={mode}
                    aria-pressed={motion === mode}
                    onClick={() => setMotion(mode)}
                  >
                    {t(`motion.${mode}`)}
                  </button>
                ))}
              </span>
            </span>
          </div>

          <div className="opt-card">
            <span className="label">{t("common.textSize")}</span>
            <span className="grow">
              <span className="segmented" role="group">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    aria-pressed={textSize === size}
                    onClick={() => setTextSize(size)}
                  >
                    {t(`textsize.${size}`)}
                  </button>
                ))}
              </span>
            </span>
          </div>

          <div className="opt-card">
            <span className="label">{t("common.haptics")}</span>
            <span className="grow">
              <Toggle
                on={haptics}
                onChange={setHaptics}
                label={t("common.haptics")}
              />
            </span>
          </div>
        </div>

        <div className="mini-grid">
          <BackupCard />

          <div className="opt-card">
            <span className="label">{t("about.title")}</span>
            <span className="grow">
              <span className="pill-grid">
                <button
                  className="pill-btn"
                  onClick={() => onOpenAbout("licenses")}
                >
                  {t("about.licensesShort")}
                </button>
                <button
                  className="pill-btn"
                  onClick={() => onOpenAbout("source")}
                >
                  {t("about.sourceShort")}
                </button>
                <button
                  className="pill-btn"
                  onClick={() => onOpenAbout("version")}
                >
                  {t("about.version")}
                </button>
                <button
                  className="pill-btn"
                  onClick={() => onOpenAbout("devs")}
                >
                  {t("about.devsShort")}
                </button>
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
