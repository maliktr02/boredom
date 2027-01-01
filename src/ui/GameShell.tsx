import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface Props {
  title: string;
  onBack: () => void;
  children: ReactNode;
}

export function GameShell({ title, onBack, children }: Props) {
  const { t } = useTranslation();
  return (
    <div className="app">
      <header className="header">
        <button onClick={onBack} aria-label={t("common.back")}>
          ← {t("common.back")}
        </button>
        <div className="spacer" />
        <h1 style={{ fontSize: "1.1rem" }}>{title}</h1>
        <div className="spacer" />
      </header>
      {children}
    </div>
  );
}
