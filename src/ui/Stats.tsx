import { useTranslation } from "react-i18next";
import { STAT_KEYS, useStats } from "../state/stats";
import { GAME_ART } from "./art";
import { IconStats } from "./Icons";

export function Stats() {
  const { t } = useTranslation();
  const games = useStats((s) => s.games);
  const hasAny = STAT_KEYS.some((k) => games[k]);

  return (
    <div className="app with-tabbar screen">
      <header className="header">
        <h1>{t("tab.stats")}</h1>
      </header>

      {!hasAny && (
        <div className="stats-empty">
          <IconStats />
          <p>{t("stats.empty")}</p>
        </div>
      )}

      <div className="stats-list">
        {STAT_KEYS.map((key) => {
          const st = games[key];
          const Art = GAME_ART[key];
          return (
            <div key={key} className="stats-row card">
              <Art className="stats-art" />
              <span className="name">{t(`game.${key}.card`)}</span>
              <span className="spacer" />
              <span className="stat">
                <span className="label">{t("stats.plays")}</span>
                <span className="value">{st?.plays ?? 0}</span>
              </span>
              <span className="stat">
                <span className="label">{t("stats.best")}</span>
                <span className="value">{st?.best ?? 0}</span>
              </span>
              <span className="stat">
                <span className="label">{t("stats.wins")}</span>
                <span className="value">{st?.wins ?? 0}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
