import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Single source of truth for the app version: the `version` file in the repo
// root. Empty/absent → "dev" (semver `x.y.z` later, see PLAYLAUNCH.md).
let appVersion = "dev";
try {
  appVersion = readFileSync("version", "utf8").trim() || "dev";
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
  },
  build: {
    target: "es2022",
  },
});
