import { App as CapacitorApp } from "@capacitor/app";
import { platform } from "./bridge";

/**
 * Android hardware/gesture back button → cancelable "boredom:back" event.
 * If the UI handles it (a game is open), it returns to home;
 * otherwise the app is minimized instead of killed.
 */
export function registerBackButton() {
  if (!platform.isNative) return;
  void CapacitorApp.addListener("backButton", () => {
    const unhandled = window.dispatchEvent(
      new CustomEvent("boredom:back", { cancelable: true }),
    );
    if (unhandled) void CapacitorApp.minimizeApp();
  });
}
