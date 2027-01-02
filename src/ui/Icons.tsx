import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Add,
  ArrowLeft,
  Bomb,
  ChartBar,
  ChevronLeft,
  ChevronRight,
  Flag,
  Gear,
  Play,
  RotateLeft,
  Timer,
  Undo,
} from "reicon-react";

/* ------------------------------------------------------------ icon set
   reicon.dev (MIT) via the tree-shaken `reicon-react` package — bundled
   offline, currentColor throughout. `.icon` sizes them in em so they
   follow the text-size setting. */

const W = { weight: "Filled" } as const;
const O = { weight: "Outline" } as const;

/* reicon glyphs are not perfectly centered in their 24×24 viewBox — these
   per-icon optical offsets (measured from the rendered bbox) make every
   icon sit exactly in the middle of its button. The `translate` property
   is used (not `transform`) so bounce animations can still use transform. */

export function IconPlay() {
  return <Play className="icon icon-play" aria-hidden="true" {...W} />;
}
export function IconStats() {
  return <ChartBar className="icon icon-stats" aria-hidden="true" {...W} />;
}
export function IconSettings() {
  return <Gear className="icon icon-settings" aria-hidden="true" {...W} />;
}
export function IconBack() {
  return <ArrowLeft className="icon icon-back" aria-hidden="true" {...W} />;
}
export function IconUndo() {
  return <Undo className="icon icon-undo" aria-hidden="true" {...W} />;
}
export function IconRedo() {
  return <RotateLeft className="icon icon-undo" aria-hidden="true" {...O} />;
}
export function IconPlus() {
  return <Add className="icon icon-plus" aria-hidden="true" {...W} />;
}
export function IconFlag() {
  return <Flag className="icon icon-flag" aria-hidden="true" {...W} />;
}
export function IconBomb() {
  return <Bomb className="icon icon-bomb" aria-hidden="true" {...W} />;
}
export function IconTimer() {
  return <Timer className="icon icon-timer" aria-hidden="true" {...O} />;
}
export function IconChevronLeft() {
  return (
    <ChevronLeft
      className="icon icon-chevron-left"
      aria-hidden="true"
      {...W}
    />
  );
}
export function IconChevronRight() {
  return (
    <ChevronRight
      className="icon icon-chevron-right"
      aria-hidden="true"
      {...W}
    />
  );
}

/* ------------------------------------------------------------ icon button
   Icon-only button with an accessible label, native hover tooltip
   (title) and a long-press tooltip bubble for touch devices. */

export function IconButton({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** toggle semantics: paints the pressed state (flag mode etc.) */
  active?: boolean;
  children: ReactNode;
}) {
  const [tip, setTip] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const clear = () => {
    clearTimeout(timer.current);
    setTip(false);
  };

  return (
    <button
      className={"icon-button" + (active ? " active" : "")}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={onClick}
      onPointerDown={() => {
        timer.current = setTimeout(() => setTip(true), 450);
      }}
      onPointerUp={clear}
      onPointerLeave={clear}
      onPointerCancel={clear}
    >
      {children}
      <span className={"tip" + (tip ? " show" : "")} aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------ tab bar */

export type Tab = "play" | "stats" | "settings";

const TABS: { id: Tab; icon: () => ReactNode }[] = [
  { id: "play", icon: IconPlay },
  { id: "stats", icon: IconStats },
  { id: "settings", icon: IconSettings },
];

export function TabBar({
  tab,
  onChange,
}: {
  tab: Tab;
  onChange: (tab: Tab) => void;
}) {
  const { t } = useTranslation();
  return (
    <nav className="tabbar" aria-label={t("app.name")}>
      {TABS.map(({ id, icon: Icon }) => (
        <button
          key={id}
          className={"tab" + (tab === id ? " active" : "")}
          aria-pressed={tab === id}
          aria-label={t(`tab.${id}`)}
          title={t(`tab.${id}`)}
          onClick={() => onChange(id)}
        >
          <Icon />
        </button>
      ))}
    </nav>
  );
}
