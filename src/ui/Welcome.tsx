import { useTranslation } from "react-i18next";
import { Logo } from "../assets/Logo";
import { useSettings } from "../state/settings";
import { sfx } from "../platform/sfx";

/**
 * One-time welcome: sets the tone — offline, no account, no tracking, MIT.
 * Single acknowledge button; language can be changed later in Settings.
 */
export function Welcome({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const setWelcomeSeen = useSettings((s) => s.setWelcomeSeen);

  return (
    <div className="app welcome screen">
      <div className="welcome-inner">
        <Logo variant="wordmark" className="welcome-logo" />
        <p className="tagline">{t("home.tagline")}</p>

        <ul className="welcome-points">
          <li>✓ {t("welcome.offline")}</li>
          <li>✓ {t("welcome.noAccount")}</li>
          <li>✓ {t("welcome.noData")}</li>
          <li>✓ {t("welcome.openSource")}</li>
        </ul>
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
    </div>
  );
}
