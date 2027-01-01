import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Home } from "./ui/Home";
import { GameShell } from "./ui/GameShell";
import { TwentyFortyEight } from "./games/2048/TwentyFortyEight";
import { platform } from "./platform/bridge";

export type GameId = "2048";

export default function App() {
  const [game, setGame] = useState<GameId | null>(null);
  const { t } = useTranslation();

  // Hardware back button (Android): close the game, else let the app minimize.
  useEffect(() => {
    const onPop = (e: Event) => {
      if (game === null) return; // unhandled → backButton.ts minimizes
      e.preventDefault();
      setGame(null);
    };
    window.addEventListener("boredom:back", onPop);
    return () => window.removeEventListener("boredom:back", onPop);
  }, [game]);

  useEffect(() => {
    platform.keepAwake(game !== null);
    return () => platform.keepAwake(false);
  }, [game]);

  if (game === "2048") {
    return (
      <GameShell title={t("game.2048")} onBack={() => setGame(null)}>
        <TwentyFortyEight />
      </GameShell>
    );
  }

  return <Home onOpen={setGame} />;
}
