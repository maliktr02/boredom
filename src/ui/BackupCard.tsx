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
    <div className="opt-card backup-card">
      <span className="label">{t("backup.title")}</span>
      <span className="grow">
        <span className="pill-stack">
          <button
            className="pill-btn"
            disabled={status === "busy" || !isNative()}
            onClick={() =>
              run(async () => {
                const { keys } = await importBackup();
                // stores read localStorage on cold start; reload applies all
                window.location.reload();
                return t("backup.imported", { count: keys });
              })
            }
          >
            {t("backup.import")}
          </button>
          <button
            className="pill-btn"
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
        </span>
      </span>
      {status === "ok" && <p className="backup-msg ok">{message}</p>}
      {status === "error" && <p className="backup-msg err">{message}</p>}
    </div>
  );
}
