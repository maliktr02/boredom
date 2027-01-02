import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Logo } from "../assets/Logo";
import { IconButton, IconBack } from "./Icons";
import { OSS_LICENSES } from "../generated/licenses";
import { getCrashLog, clearCrashLog } from "../debug/errorOverlay";
import donations from "../data/donations.json";
import type { AboutSection } from "./Settings";

const REPO_URL = "https://github.com/maliktr02/boredom";
const DEV_URL = "https://github.com/maliktr02";

interface Donations {
  githubSponsors?: string;
  patreon?: string;
  "ko-fi"?: string;
  crypto?: { label: string; address: string }[];
}

const links = donations as Donations;
const SUPPORT: { label: string; url: string }[] = [
  { label: "GitHub Sponsors", url: links.githubSponsors ?? "" },
  { label: "Patreon", url: links.patreon ?? "" },
  { label: "Ko-fi", url: links["ko-fi"] ?? "" },
].filter((l) => l.url);
const CRYPTO = links.crypto ?? [];

/** `v1.0.0 'Sloth'` once released, "dev" until then (repo-root `version`). */
export const VERSION_LABEL =
  __APP_VERSION__ === "dev"
    ? "dev"
    : __APP_CODENAME__
      ? `v${__APP_VERSION__} '${__APP_CODENAME__}'`
      : `v${__APP_VERSION__}`;

const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.`;

export function About({
  onBack,
  initialSection,
}: {
  onBack: () => void;
  initialSection?: AboutSection;
}) {
  const { t } = useTranslation();
  const [showLicenses, setShowLicenses] = useState(
    initialSection === "licenses",
  );
  const [showCrash, setShowCrash] = useState(false);
  const crashes = getCrashLog();

  // deep-link from the settings pills: jump to the requested section
  useEffect(() => {
    if (initialSection)
      document
        .getElementById(`about-${initialSection}`)
        ?.scrollIntoView({ block: "start" });
  }, [initialSection]);

  return (
    <div className="app screen">
      <header className="header">
        <IconButton label={t("common.back")} onClick={onBack}>
          <IconBack />
        </IconButton>
        <div className="spacer" />
        <h1 style={{ fontSize: "1.1rem" }}>{t("about.title")}</h1>
        <div className="spacer" />
      </header>

      <div className="about-brand">
        <Logo variant="wordmark" className="logo" />
        <div className="tagline">{VERSION_LABEL}</div>
      </div>

      <div className="chips">
        <span className="chip">{t("about.noAds")}</span>
        <span className="chip">{t("about.noAccount")}</span>
        <span className="chip">{t("about.noTracking")}</span>
        <span className="chip">{t("about.offline")}</span>
      </div>

      <section id="about-licenses" className="card about-section">
        <h2>{t("about.license")}</h2>
        <p className="about-mit">
          MIT © 2027 maliktr02 — {MIT}
        </p>
        <button onClick={() => setShowLicenses(!showLicenses)}>
          {t("about.thirdParty")} {showLicenses ? "▴" : "▾"}
        </button>
        {showLicenses && (
          <ul className="about-licenses">
            {OSS_LICENSES.map((p) => (
              <li key={p.name}>
                <span>{p.name}</span>
                <span className="muted">
                  {p.version} · {p.license}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {SUPPORT.length + CRYPTO.length > 0 && (
        <section className="card about-section">
          <h2>{t("about.support")}</h2>
          <p className="muted">{t("about.supportNote")}</p>
          {SUPPORT.map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
          {CRYPTO.map((c) => (
            <p key={c.address} className="about-crypto">
              <strong>{c.label}</strong> <code>{c.address}</code>
            </p>
          ))}
        </section>
      )}

      <section id="about-version" className="card about-section">
        <h2>{t("about.version")}</h2>
        <p className="about-mit">
          {VERSION_LABEL}
          {__APP_VERSION__ === "dev" ? ` · ${t("about.devBuild")}` : ""}
        </p>
      </section>

      <section id="about-devs" className="card about-section">
        <h2>{t("about.devs")}</h2>
        <a href={DEV_URL} target="_blank" rel="noopener">
          maliktr02
        </a>
        <a href={`${REPO_URL}/graphs/contributors`} target="_blank" rel="noopener">
          {t("about.contributors")}
        </a>
      </section>

      <section id="about-source" className="card about-section">
        <h2>{t("about.source")}</h2>
        <a href={REPO_URL} target="_blank" rel="noopener">
          {REPO_URL.replace("https://", "")}
        </a>
        <a href={`${REPO_URL}/blob/main/PRIVACY.md`} target="_blank" rel="noopener">
          {t("about.privacy")}
        </a>
      </section>

      {crashes.length > 0 && (
        <section className="card about-section">
          <h2>{t("about.crashes")}</h2>
          <button onClick={() => setShowCrash(!showCrash)}>
            {t("about.crashesShow", { count: crashes.length })} {showCrash ? "▴" : "▾"}
          </button>
          {showCrash && (
            <>
              <ul className="about-crashlog">
                {crashes.map((c, i) => (
                  <li key={i}>
                    <span className="muted">{new Date(c.at).toLocaleString()}</span>
                    <code>{c.message}</code>
                  </li>
                ))}
              </ul>
              <button onClick={clearCrashLog}>{t("about.crashesClear")}</button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
