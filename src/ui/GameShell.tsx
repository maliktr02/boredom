import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TransitionOrigin } from "../App";
import { motionIsLow } from "../state/settings";
import { IconBack, IconButton } from "./Icons";
import { animateSpring } from "./motion";
import { sfx } from "../platform/sfx";

interface Props {
  title: string;
  /** rect of the card we were opened from (shared-element transition) */
  origin: TransitionOrigin | null;
  exiting: boolean;
  onBack: () => void;
  onExited: () => void;
  children: ReactNode;
}

/** Scale of the full-screen shell when collapsed into the tapped card. */
function cardScale(origin: TransitionOrigin | null, el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return origin
    ? { sx: origin.w / r.width, sy: origin.h / r.height }
    : { sx: 0.86, sy: 0.86 };
}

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

  const setOriginStyle = (el: HTMLElement) => {
    if (origin) {
      el.style.transformOrigin = `${origin.x - el.getBoundingClientRect().left + origin.w / 2}px ${origin.y - el.getBoundingClientRect().top + origin.h / 2}px`;
    } else {
      el.style.transformOrigin = "50% 40%";
    }
  };

  // Enter: spring-grow out of the card we tapped (shared-element feel).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setOriginStyle(el);
    const { sx, sy } = cardScale(origin, el);
    animateSpring(
      el,
      (v) => ({
        opacity: Math.min(1, 0.2 + v * 1.4),
        transform: `scale(${sx + (1 - sx) * v}, ${sy + (1 - sy) * v})`,
      }),
      { stiffness: 210, damping: 20 },
    )?.finished.then(() => {
      el.style.transform = "";
    });
    // the toolbar glides in a beat later
    const header = el.querySelector<HTMLElement>(".header");
    if (header && !motionIsLow()) {
      header.animate(
        [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1 }],
        { duration: 300, delay: 90, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Exit: shrink back toward the same card, then unmount.
  useEffect(() => {
    const el = root.current;
    if (!el || !exiting) return;
    if (motionIsLow()) {
      onExited();
      return;
    }
    setOriginStyle(el);
    const { sx, sy } = cardScale(origin, el);
    const anim = el.animate(
      [
        { opacity: 1, transform: "scale(1, 1)" },
        { opacity: 0, transform: `scale(${sx}, ${sy})` },
      ],
      { duration: 230, easing: "cubic-bezier(0.4, 0, 0.9, 0.5)", fill: "forwards" },
    );
    anim.finished.then(onExited).catch(() => onExited());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exiting]);

  return (
    <div className="app" ref={root}>
      <header className="header">
        <IconButton
          label={t("common.back")}
          onClick={() => {
            sfx("close");
            onBack();
          }}
        >
          <IconBack />
        </IconButton>
        <div className="spacer" />
        <h1 style={{ fontSize: "1.1rem" }}>{title}</h1>
        <div className="spacer" />
      </header>
      {children}
    </div>
  );
}
