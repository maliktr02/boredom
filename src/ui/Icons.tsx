import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

/* ------------------------------------------------------------ icon set
   One-file inline icons (24px grid, single-colour) so nothing extra is
   shipped and icons always follow currentColor. */

export function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
    </svg>
  );
}

export function IconStats() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M4 20v-8h3.5v8zM10.25 20V4h3.5v16zM16.5 20v-6H20v6z" />
    </svg>
  );
}

export function IconSettings() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="icon"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M4 7h8M18 7h2M4 12h4M14 12h6M4 17h10M20 17h0" />
      <circle cx="15" cy="7" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="11" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="17" cy="17" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconBack() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M15.4 4.6 8 12l7.4 7.4 1.4-1.4L10.8 12l6-6z" />
    </svg>
  );
}

export function IconUndo() {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d="M12.5 8V4.5L6 9l6.5 4.5V11a5 5 0 1 1-5 5H5.5a7 7 0 1 0 7-8z" />
    </svg>
  );
}

export function IconPlus() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="icon"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/* ------------------------------------------------------------ icon button
   Icon-only button with an accessible label, native hover tooltip
   (title) and a long-press tooltip bubble for touch devices. */

export function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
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
      className="icon-button"
      aria-label={label}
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
  { id: "play", icon: IconGrid },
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
          onClick={() => onChange(id)}
        >
          <Icon />
          <span>{t(`tab.${id}`)}</span>
        </button>
      ))}
    </nav>
  );
}
