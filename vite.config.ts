import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Capacitor loads the bundle from the filesystem; relative paths required.
  base: "./",
  build: {
    target: "es2022",
  },
});
