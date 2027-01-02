import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { platform } from "./bridge";

/**
 * Zero-cost, offline backup: every `boredom.*` localStorage key (settings,
 * stats, in-progress games) is exported to a single JSON file in Documents —
 * shared from there if desired — and can be imported back. Pairs with Android
 * Auto Backup for the hands-off path.
 */

const FILE_NAME = "boredom-backup.json";
const PREFIX = "boredom.";
const FORMAT = 1;

interface BackupFile {
  format: number;
  app: "boredom";
  exportedAt: string;
  entries: Record<string, string>;
}

function collectEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) entries[key] = localStorage.getItem(key)!;
  }
  return entries;
}

export function backupSizeBytes(): number {
  return new Blob([JSON.stringify(collectEntries())]).size;
}

/** Write the backup file; returns its path. Opens the share sheet on request. */
export async function exportBackup(share = true): Promise<string> {
  const file: BackupFile = {
    format: FORMAT,
    app: "boredom",
    exportedAt: new Date().toISOString(),
    entries: collectEntries(),
  };
  const result = await Filesystem.writeFile({
    path: FILE_NAME,
    data: JSON.stringify(file),
    directory: Directory.Documents,
    recursive: true,
  });
  if (share) {
    await Share.share({
      title: FILE_NAME,
      text: "boredom yedeği / boredom backup",
      url: result.uri,
      dialogTitle: "boredom",
    }).catch(() => {
      /* user dismissed the sheet — the file is saved regardless */
    });
  }
  return result.uri;
}

export interface ImportResult {
  keys: number;
  exportedAt?: string;
}

/**
 * Import from the standard Documents file (what Auto Backup can't reach and
 * the user re-copied back). Throws if missing or malformed.
 */
export async function importBackup(): Promise<ImportResult> {
  const read = await Filesystem.readFile({
    path: FILE_NAME,
    directory: Directory.Documents,
    // native returns utf8 text with this; web returns a Blob either way
    ...(platform.isNative ? { encoding: Encoding.UTF8 } : {}),
  });
  const text =
    typeof read.data === "string"
      ? read.data
      : await new Response(read.data as Blob).text();
  const file = JSON.parse(text) as BackupFile;
  if (file.app !== "boredom" || typeof file.entries !== "object")
    throw new Error("not a boredom backup file");
  let keys = 0;
  for (const [key, value] of Object.entries(file.entries)) {
    if (key.startsWith(PREFIX) && typeof value === "string") {
      localStorage.setItem(key, value);
      keys++;
    }
  }
  return { keys, exportedAt: file.exportedAt };
}

export async function backupFileExists(): Promise<boolean> {
  try {
    await Filesystem.getUri({ path: FILE_NAME, directory: Directory.Documents });
    return true;
  } catch {
    return false;
  }
}

/** Web fallback (dev browser): download via an <a> element (no Filesystem plugin). */
export async function exportBackupWeb(): Promise<void> {
  const file: BackupFile = {
    format: FORMAT,
    app: "boredom",
    exportedAt: new Date().toISOString(),
    entries: collectEntries(),
  };
  const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = FILE_NAME;
  a.click();
  URL.revokeObjectURL(url);
}

export function isNative(): boolean {
  return platform.isNative;
}
