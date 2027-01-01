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
};

export default config;
