import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Single source of truth for the app version: the `version` file in the repo
// root — "x.y.z" optionally followed by a codename ("1.0.0 Sloth").
// Empty/absent → "dev" (see PLAYLAUNCH.md).
let appVersion = "dev";
let appCodename = "";
try {
  const raw = readFileSync("version", "utf8").trim();
  if (raw) {
    const parts = raw.split(/\s+/);
    appVersion = parts[0];
    appCodename = parts.slice(1).join(" ");
  }
} catch {
  /* keep dev */
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Capacitor loads the bundle from the filesystem; relative paths required.
  base: "./",
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
    __APP_CODENAME__: JSON.stringify(appCodename),
  },
  build: {
    target: "es2022",
  },
});
