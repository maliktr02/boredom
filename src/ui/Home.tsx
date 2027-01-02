import { useTranslation } from "react-i18next";
import type { GameId } from "../App";
import { GAME_ART } from "./art";
import { sfx } from "../platform/sfx";

/* All shipped games; future entries appear here as they become playable. */
const GAMES: { id: string; playable?: GameId }[] = [
  { id: "2048", playable: "2048" },
  { id: "minesweeper", playable: "minesweeper" },
  { id: "sudoku" },
  { id: "chess" },
  { id: "mahjong" },
  { id: "battleship" },
];

interface Props {
  onOpen: (game: GameId, origin: DOMRect | null) => void;
}

export function Home({ onOpen }: Props) {
  const { t } = useTranslation();

  return (
    <div className="app with-tabbar screen">
      <h1 className="screen-title">{t("tab.play")}</h1>

      <main className="game-grid">
        {GAMES.map(({ id, playable }, i) => {
          const Art = GAME_ART[id];
          return (
            <button
              key={id}
              className={"game-card" + (playable ? "" : " soon")}
              disabled={!playable}
              style={{ animationDelay: `${i * 45}ms` }}
              onClick={(e) => {
                if (!playable) return;
                sfx("open");
                onOpen(playable, e.currentTarget.getBoundingClientRect());
              }}
            >
              <span className="game-thumb">
                <Art className="game-art" />
                {!playable && (
                  <span className="badge">{t("common.soon")}</span>
                )}
              </span>
              <span className="name">{t(`game.${id}.card`)}</span>
            </button>
          );
        })}
      </main>
    </div>
  );
}
