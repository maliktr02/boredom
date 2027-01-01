/**
 * Crash overlay: if the app ever fails to render (JS error on an unknown
 * WebView), show the error on screen instead of a blank page. Offline app,
 * no telemetry — the screen is our bug reporter.
 */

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
    show(`${e.message}\n${e.filename ?? ""}:${e.lineno ?? 0}:${e.colno ?? 0}`);
  });
  window.addEventListener("unhandledrejection", (e) => {
    show(String((e.reason as Error)?.stack ?? e.reason));
  });
}
