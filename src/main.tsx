import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initI18n } from "./i18n";
import { applyTheme, applyTextSize, useSettings } from "./state/settings";
import { registerBackButton } from "./platform/backButton";
import { installErrorOverlay } from "./debug/errorOverlay";
import "./styles/global.css";

// Order matters: overlay first (to catch anything below), then i18n init
// with the stored language, then theme + native wiring.
installErrorOverlay();
initI18n(useSettings.getState().language);
applyTheme();
applyTextSize();
registerBackButton();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
