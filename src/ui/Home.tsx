import { useTranslation } from "react-i18next";
import type { GameId } from "../App";
import { Logo } from "../assets/Logo";
import { GAME_ART } from "./art";
import { sfx } from "../platform/sfx";

const GAMES: { id: string; playable?: GameId }[] = [
  { id: "2048", playable: "2048" },
  { id: "sudoku" },
  { id: "minesweeper" },
  { id: "chess" },
];

interface Props {
  onOpen: (game: GameId, origin: DOMRect | null) => void;
}

export function Home({ onOpen }: Props) {
  const { t } = useTranslation();

  return (
    <div className="app with-tabbar screen">
      <header className="header">
        <div>
          <Logo variant="wordmark" className="logo" />
          <div className="tagline">{t("home.tagline")}</div>
        </div>
      </header>

      <main className="game-grid">
        {GAMES.map(({ id, playable }, i) => {
          const Art = GAME_ART[id];
          return (
            <button
              key={id}
              className={"game-card" + (playable ? "" : " soon")}
              disabled={!playable}
              style={{ animationDelay: `${i * 40}ms` }}
              onClick={(e) => {
                if (!playable) return;
                sfx("tap");
                onOpen(playable, e.currentTarget.getBoundingClientRect());
              }}
            >
              <Art className="game-art" />
              <span className="name">{t(`game.${id}.card`)}</span>
              {!playable && <span className="badge">{t("common.soon")}</span>}
            </button>
          );
        })}
      </main>
    </div>
  );
}
