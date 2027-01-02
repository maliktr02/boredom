import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Home } from "./ui/Home";
import { Stats } from "./ui/Stats";
import { Settings } from "./ui/Settings";
import { About } from "./ui/About";
import type { AboutSection } from "./ui/Settings";
import { Welcome } from "./ui/Welcome";
import { GameShell } from "./ui/GameShell";
import { BootSplash } from "./ui/BootSplash";
import { TabBar, type Tab } from "./ui/Icons";
import { TwentyFortyEight } from "./games/2048/TwentyFortyEight";
import { platform } from "./platform/bridge";
import { sfx } from "./platform/sfx";
import { useSettings, motionIsLow } from "./state/settings";

export type GameId = "2048";

/** Viewport-space midpoint of the card a game was opened from, used as the
 *  transform origin for the enter/exit (FLIP-style) transition. */
export interface TransitionOrigin {
  x: number;
  y: number;
}

export default function App() {
  const [booted, setBooted] = useState(false);
  const [tab, setTab] = useState<Tab>("play");
  const [game, setGame] = useState<GameId | null>(null);
  const [origin, setOrigin] = useState<TransitionOrigin | null>(null);
  const [exiting, setExiting] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [aboutSection, setAboutSection] = useState<AboutSection | undefined>();
  const welcomeSeen = useSettings((s) => s.welcomeSeen);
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

  const changeTab = (next: Tab) => {
    if (next === tab) return;
    sfx("tap");
    setAboutOpen(false);
    setTab(next);
  };

  // Hardware back button (Android), innermost layer first: game → about →
  // non-play tab → play; otherwise unhandled so backButton.ts minimizes.
  useEffect(() => {
    const onPop = (e: Event) => {
      if (game !== null) {
        e.preventDefault();
        requestClose();
      } else if (!welcomeSeen) {
        e.preventDefault(); // welcome must be acknowledged
      } else if (aboutOpen) {
        e.preventDefault();
        setAboutOpen(false);
      } else if (tab !== "play") {
        e.preventDefault();
        setTab("play");
      }
    };
    window.addEventListener("boredom:back", onPop);
    return () => window.removeEventListener("boredom:back", onPop);
  }, [game, tab, aboutOpen, welcomeSeen, requestClose]);

  useEffect(() => {
    platform.keepAwake(game !== null);
    return () => platform.keepAwake(false);
  }, [game]);

  return (
    <>
      {!booted && <BootSplash onDone={() => setBooted(true)} />}
      {!welcomeSeen ? (
        <Welcome onDone={() => undefined} />
      ) : game === "2048" ? (
        <GameShell
          title={t("game.2048")}
          origin={origin}
          exiting={exiting}
          onBack={requestClose}
          onExited={finishClose}
        >
          <TwentyFortyEight />
        </GameShell>
      ) : aboutOpen ? (
        <About
          onBack={() => setAboutOpen(false)}
          initialSection={aboutSection}
        />
      ) : (
        <>
          {tab === "play" && <Home onOpen={openGame} />}
          {tab === "stats" && <Stats />}
          {tab === "settings" && (
            <Settings
              onOpenAbout={(section) => {
                setAboutSection(section);
                setAboutOpen(true);
              }}
            />
          )}
          <TabBar tab={tab} onChange={changeTab} />
        </>
      )}
    </>
  );
}
