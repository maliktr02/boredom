/**
 * PlatformBridge — the single seam between game/app code and the host shell
 * (Capacitor on Android/iOS, Tauri on desktop, plain browser in dev).
 *
 * Game code must NEVER import @capacitor/* or @tauri/* directly.
 */

export interface PlatformBridge {
  readonly name: "android" | "ios" | "windows" | "macos" | "linux" | "web";
  readonly isNative: boolean;
  /** Vibrate briefly on supported devices; no-op elsewhere. */
  haptic(): void;
  /** Prevent the screen from sleeping while a game is running. */
  keepAwake(on: boolean): void;
}

class WebBridge implements PlatformBridge {
  readonly name: PlatformBridge["name"] = "web";
  readonly isNative = false as boolean;

  #wakeLock: WakeLockSentinel | null = null;

  haptic() {
    navigator.vibrate?.(10);
  }

  keepAwake(on: boolean) {
    if (!("wakeLock" in navigator)) return;
    if (on) {
      void navigator.wakeLock
        .request("screen")
        .then((s) => (this.#wakeLock = s))
        .catch(() => {});
    } else {
      void this.#wakeLock?.release();
      this.#wakeLock = null;
    }
  }
}

declare global {
  interface Window {
    Capacitor?: { getPlatform(): string };
  }
}/**
 * Capacitor bridge. @capacitor/app (hardware back button) and persistent
 * storage are wired in as features land.
 */
class CapacitorBridge extends WebBridge {
  override readonly isNative = true;
  override readonly name: PlatformBridge["name"];

  constructor() {
    super();
    const platform = window.Capacitor?.getPlatform();
    this.name =
      platform === "android" || platform === "ios"
        ? platform
        : platform === "windows"
          ? "windows"
          : "web";
  }

  override haptic() {
    // @capacitor/haptics will provide real patterns; vibrate works on Android.
    navigator.vibrate?.(10);
  }
}

// The Capacitor web runtime also defines window.Capacitor (getPlatform()
// returns "web"), so only treat it as native when the platform is real.
const capacitorNative =
  !!window.Capacitor && window.Capacitor.getPlatform() !== "web";

export const platform: PlatformBridge = capacitorNative
  ? new CapacitorBridge()
  : new WebBridge();
