import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initI18n } from "./i18n";
import {
  applyAccent,
  applyMotion,
  applyTextSize,
  applyTheme,
  useSettings,
} from "./state/settings";
import { registerBackButton } from "./platform/backButton";
import { primeAudio } from "./platform/audio";
import { installErrorOverlay } from "./debug/errorOverlay";
import "./assets/fonts/fonts.css";
import "./styles/global.css";

// Order matters: overlay first (to catch anything below), then i18n init
// with the stored language, then theme + native wiring.
installErrorOverlay();
initI18n(useSettings.getState().language);
applyTheme();
applyAccent();
applyTextSize();
applyMotion();
primeAudio();
registerBackButton();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
