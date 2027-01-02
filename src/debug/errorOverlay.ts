/**
 * Crash log: a small local ring buffer (localStorage) of the last few
 * errors, shown on the About screen. Fully offline — nothing is uploaded.
 */

const KEY = "boredom.crashlog";
const MAX = 5;

export interface CrashEntry {
  at: number;
  message: string;
}

function read(): CrashEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as CrashEntry[];
  } catch {
    return [];
  }
}

export function getCrashLog(): CrashEntry[] {
  return read();
}

export function clearCrashLog() {
  localStorage.removeItem(KEY);
}

function record(message: string) {
  try {
    const log = [...read(), { at: Date.now(), message }].slice(-MAX);
    localStorage.setItem(KEY, JSON.stringify(log));
  } catch {
    /* storage may be unavailable — never crash the crash reporter */
  }
}

function show(message: string) {
  if (document.getElementById("boredom-error")) return;
  const box = document.createElement("div");
  box.id = "boredom-error";
  box.style.cssText = [
    "position:fixed",
    "left:8px",
    "right:8px",
    "bottom:calc(8px + env(safe-area-inset-bottom))",
    "max-height:45vh",
    "overflow:auto",
    "background:#24282e",
    "color:#e7e2d8",
    "padding:12px",
    "border-radius:10px",
    "font:12px/1.5 monospace",
    "white-space:pre-wrap",
    "z-index:9999",
  ].join(";");
  box.textContent = `boredom — bir şey ters gitti:\n\n${message}`;
  document.body.append(box);
}

export function installErrorOverlay() {
  window.addEventListener("error", (e) => {
    const msg = `${e.message}\n${e.filename ?? ""}:${e.lineno ?? 0}:${e.colno ?? 0}`;
    record(msg);
    show(msg);
  });
  window.addEventListener("unhandledrejection", (e) => {
    const msg = String((e.reason as Error)?.stack ?? e.reason);
    record(msg);
    show(msg);
  });
}
