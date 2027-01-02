import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.boredom.app",
  appName: "boredom",
  webDir: "dist",
  backgroundColor: "#e7e2d8",
  android: {
    backgroundColor: "#e7e2d8",
    allowMixedContent: false,
  },
  // short native splash — the branded BootSplash takes over almost at once
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 400,
      fadeOutDuration: 200,
      androidScaleType: "CENTER",
      backgroundColor: "#e7e2d8",
    },
  },
};

export default config;
