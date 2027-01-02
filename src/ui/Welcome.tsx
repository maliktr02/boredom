import { useTranslation } from "react-i18next";
import { Logo } from "../assets/Logo";
import { useSettings } from "../state/settings";
import { VERSION_LABEL } from "./About";
import { sfx } from "../platform/sfx";

/**
 * Opening screen (one-time): the whole promise in one italic sentence,
 * a "start" pill, and the version with its codename at the bottom.
 */
export function Welcome({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const setWelcomeSeen = useSettings((s) => s.setWelcomeSeen);

  return (
    <div className="app welcome screen">
      <Logo variant="wordmark" className="welcome-logo" />

      <div className="welcome-pitch">
        <p>{t("welcome.pitch")}</p>
      </div>

      <div className="welcome-actions">
        <button
          className="welcome-start"
          onClick={() => {
            sfx("tap");
            setWelcomeSeen();
            onDone();
          }}
        >
          {t("welcome.start")}
        </button>
      </div>

      <div className="welcome-version">{VERSION_LABEL}</div>
    </div>
  );
}
