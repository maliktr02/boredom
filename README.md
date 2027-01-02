# boredom

A hub for classic board and mind games — completely offline, ad-free, account
-free, and open source. One download; everything stays on your device.

**Stack:** TypeScript + React (Vite) · Mobile: Capacitor (Android first) ·
Desktop: Tauri (planned)

## Games

| Game | Status |
| --- | --- |
| 2048 | ✔ playable (swipe + keyboard, undo, best score, stats) |
| Sudoku | planned |
| Minesweeper | planned |
| Chess (offline AI + local two-player) | planned |

Next up: Reversi, Mahjong Solitaire, Klondike, Battleship.

## Why

Modern mobile gaming means ads, trackers, accounts, and constant networking.
boredom is the opposite: no network permission at all (literally — the
Android manifest does not request `INTERNET`), no analytics, no in-app
purchases. Game rules are plain TypeScript with unit tests; progress lives in
local storage and can be exported to a file (Settings → Backup).

Available in 31 languages, including full right-to-left support.

## Development

```sh
npm install
npm run dev          # develop in the browser (http://localhost:5173)
npm test             # unit tests for game logic
npm run build        # type-check + production web build
```

### Android (APK)

Prerequisite: Android SDK (`ANDROID_HOME` set) and a recent JDK.

```sh
npm run apk          # build web assets, sync Capacitor, assemble debug APK
```

The APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`.

### Release builds

See [`PLAYLAUNCH.md`](PLAYLAUNCH.md) for the full checklist: version file,
signing, AAB, and store listing.

## Repository layout

```
src/
  games/<id>/        one folder per game: logic.ts (pure), store.ts, UI
  ui/                shared chrome: tabs, settings, about, icons, art
  platform/          PlatformBridge seam (Capacitor/native vs web)
  i18n/              language registry + i18next setup
  locales/           one JSON pack per language (31 languages)
  state/             persisted zustand stores (settings, stats)
  styles/            design tokens + global stylesheet (logical CSS, RTL-safe)
scripts/             logo/icon generators, locale + license generators
assets/, android/    brand sources and the Capacitor Android project
```

## Contributing

Contributions are welcome — new games, translations, and design help. See
[`CONTRIBUTING.md`](CONTRIBUTING.md). Translations start as machine
translations; native-speaker corrections are especially valued.

## Documentation

- [`PRIVACY.md`](PRIVACY.md) — the entire data policy is "none".
- [`DONATIONS.md`](DONATIONS.md) — optional support channels.
- [`PLAYLAUNCH.md`](PLAYLAUNCH.md) — release engineering checklist.

## License

[MIT](LICENSE) © 2027 maliktr02
