import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TransitionOrigin } from "../App";
import { motionIsLow } from "../state/settings";

interface Props {
  title: string;
  /** midpoint of the card we were opened from (FLIP-style origin) */
  origin: TransitionOrigin | null;
  exiting: boolean;
  onBack: () => void;
  onExited: () => void;
  children: ReactNode;
}

const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function GameShell({
  title,
  origin,
  exiting,
  onBack,
  onExited,
  children,
}: Props) {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);

  const setOriginStyle = () => {
    const el = root.current;
    if (!el) return;
    if (origin) {
      const r = el.getBoundingClientRect();
      el.style.transformOrigin = `${origin.x - r.left}px ${origin.y - r.top}px`;
    } else {
      el.style.transformOrigin = "50% 40%";
    }
  };

  // Enter: spring-scale out of the card we tapped.
  useEffect(() => {
    const el = root.current;
    if (!el || motionIsLow()) return;
    setOriginStyle();
    el.animate(
      [
        { opacity: 0, transform: "scale(0.85)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 360, easing: SPRING },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Exit: shrink back toward the same origin, then unmount.
  useEffect(() => {
    const el = root.current;
    if (!el || !exiting) return;
    if (motionIsLow()) {
      onExited();
      return;
    }
    setOriginStyle();
    const anim = el.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.85)" },
      ],
      { duration: 220, easing: EASE_OUT, fill: "forwards" },
    );
    anim.finished.then(onExited).catch(() => onExited());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exiting]);

  return (
    <div className="app" ref={root}>
      <header className="header">
        <button className="icon-button" onClick={onBack} aria-label={t("common.back")} title={t("common.back")}>
          <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
            <path d="M15.4 4.6 8 12l7.4 7.4 1.4-1.4L10.8 12l6-6z" />
          </svg>
        </button>
        <div className="spacer" />
        <h1 style={{ fontSize: "1.1rem" }}>{title}</h1>
        <div className="spacer" />
      </header>
      {children}
    </div>
  );
}
