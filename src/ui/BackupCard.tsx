import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  exportBackup,
  exportBackupWeb,
  importBackup,
  isNative,
} from "../platform/backup";
import { sfx } from "../platform/sfx";

type Status = "idle" | "busy" | "ok" | "error";

/** Offline backup card: export/import a JSON snapshot of all app data. */
export function BackupCard() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const run = async (fn: () => Promise<string>) => {
    setStatus("busy");
    try {
      setMessage(await fn());
      setStatus("ok");
      sfx("undo");
    } catch (e) {
      setMessage(t("backup.failed"));
      setStatus("error");
      console.error(e);
    }
  };

  return (
    <section className="card backup-card">
      <h2>{t("backup.title")}</h2>
      <p className="muted">{t("backup.note")}</p>
      <div className="segmented" role="group">
        <button
          disabled={status === "busy"}
          onClick={() =>
            run(async () => {
              if (isNative()) await exportBackup(true);
              else await exportBackupWeb();
              return t("backup.exported");
            })
          }
        >
          {t("backup.export")}
        </button>
        <button
          disabled={status === "busy" || !isNative()}
          title={isNative() ? undefined : t("backup.note")}
          onClick={() =>
            run(async () => {
              const { keys } = await importBackup();
              // settings/stats stores read localStorage on next cold start;
              // reloading is the simplest consistent apply.
              window.location.reload();
              return t("backup.imported", { count: keys });
            })
          }
        >
          {t("backup.import")}
        </button>
      </div>
      {status === "ok" && <p className="backup-msg ok">{message}</p>}
      {status === "error" && <p className="backup-msg err">{message}</p>}
    </section>
  );
}
