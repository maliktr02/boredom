import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Home } from "./ui/Home";
import { GameShell } from "./ui/GameShell";
import { BootSplash } from "./ui/BootSplash";
import { TwentyFortyEight } from "./games/2048/TwentyFortyEight";
import { platform } from "./platform/bridge";
import { motionIsLow } from "./state/settings";

export type GameId = "2048";

/** Viewport-space midpoint of the card a game was opened from, used as the
 *  transform origin for the enter/exit (FLIP-style) transition. */
export interface TransitionOrigin {
  x: number;
  y: number;
}

export default function App() {
  const [booted, setBooted] = useState(false);
  const [game, setGame] = useState<GameId | null>(null);
  const [origin, setOrigin] = useState<TransitionOrigin | null>(null);
  const [exiting, setExiting] = useState(false);
  const { t } = useTranslation();

  const openGame = (id: GameId, rect: DOMRect | null) => {
    setOrigin(
      rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : null,
    );
    setGame(id);
  };

  /** Play the shrink-out first (unless low motion), then unmount. */
  const requestClose = useCallback(() => {
    if (motionIsLow()) setGame(null);
    else setExiting(true);
  }, []);

  const finishClose = () => {
    setGame(null);
    setExiting(false);
    setOrigin(null);
  };

  // Hardware back button (Android): close the game, else let the app minimize.
  useEffect(() => {
    const onPop = (e: Event) => {
      if (game === null) return; // unhandled → backButton.ts minimizes
      e.preventDefault();
      requestClose();
    };
    window.addEventListener("boredom:back", onPop);
    return () => window.removeEventListener("boredom:back", onPop);
  }, [game, requestClose]);

  useEffect(() => {
    platform.keepAwake(game !== null);
    return () => platform.keepAwake(false);
  }, [game]);

  return (
    <>
      {!booted && <BootSplash onDone={() => setBooted(true)} />}
      {game === "2048" ? (
        <GameShell
          title={t("game.2048")}
          origin={origin}
          exiting={exiting}
          onBack={requestClose}
          onExited={finishClose}
        >
          <TwentyFortyEight />
        </GameShell>
      ) : (
        <Home onOpen={openGame} />
      )}
    </>
  );
}
