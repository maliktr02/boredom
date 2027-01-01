import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initI18n } from "./i18n";
import { applyTheme, initSettings } from "./state/settings";
import { registerBackButton } from "./platform/backButton";
import { installErrorOverlay } from "./debug/errorOverlay";
import "./styles/global.css";

installErrorOverlay();
initSettings();
initI18n();
applyTheme();
registerBackButton();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
