<div align="center">

# boredom

**Classic board and mind games, completely offline.**

[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![platform: Android](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)](#android)
[![requires: Android 8.0+](https://img.shields.io/badge/requires-Android_8.0%2B-green)](#requirements-and-installation)
[![100% offline](https://img.shields.io/badge/100%25_offline-no_INTERNET_permission-2f6f6a)](#privacy-you-can-verify)
[![no ads · no accounts](https://img.shields.io/badge/ads_none%C2%B7accounts_none-critical)](#principles)
[![39 languages](https://img.shields.io/badge/languages-39-informational)](#translations)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

*One download. No account, no advertisements, no tracking — ever.*

</div>

---

## Contents

- [About](#about)
- [Screenshots](#screenshots)
- [Games](#games)
- [Principles](#principles)
- [Privacy you can verify](#privacy-you-can-verify)
- [Design: colour and accessibility](#design-colour-and-accessibility)
- [Requirements and installation](#requirements-and-installation)
- [Development](#development)
- [Repository layout](#repository-layout)
- [Versioning and releases](#versioning-and-releases)
- [Translations](#translations)
- [Contributing](#contributing)
- [Documentation](#documentation)
- [License](#license)

## About

boredom is a single, quiet hub for the games that outlived every trend:
sliding tiles, grids of logic, boards of patience. It is built for the train,
the waiting room and the airplane — everywhere a classic game belongs and a
data plan does not.

There is no server behind this application. Every byte it has ever needed is
inside the APK, and every byte it ever writes stays on your device. The
Android manifest does not request the `INTERNET` permission, which means the
operating system itself prevents the app from reaching the network — the
offline guarantee is enforced by the platform, not promised by us.

## Screenshots

| Play | 2048 | Minesweeper |
| :---: | :---: | :---: |
| ![Home](docs/screenshots/home.png) | ![2048](docs/screenshots/game-2048.png) | ![Minesweeper](docs/screenshots/game-minesweeper.png) |

| Settings | Dark theme with violet accent | Right-to-left layout (Arabic) |
| :---: | :---: | :---: |
| ![Settings](docs/screenshots/settings.png) | ![Dark](docs/screenshots/settings-dark.png) | ![RTL](docs/screenshots/home-rtl.png) |

## Games

**Playable today**

- **2048** — swipe or keyboard controls, undo, best-score records, win
  celebrations and per-game statistics, all stored on the device.
- **Minesweeper** — three board sizes, flood-fill reveals, chording,
  long-press or flag-mode flagging, a running clock with per-size best times.

**In development**

Four more classics are already present on the home screen as previews and are
being built in the open: **Sudoku**, **Chess** (offline AI plus local
two-player), **Mahjong solitaire** and **Battleship**.

**Planned**

The long-term menu of candidates — solitaire, Reversi, Nonogram, backgammon
and others, each assessed against the offline, dependency-free rulebook — is
maintained in [`docs/IDEAS.md`](docs/IDEAS.md).

## Principles

- **Genuinely offline.** No network access exists to be audited; the
  permission is absent from the manifest.
- **No advertisements, no accounts, no analytics, no in-app purchases.**
  The entire data policy is documented in [`PRIVACY.md`](PRIVACY.md) and fits
  in one sentence: none.
- **Honest scope.** The app says what is playable and what is coming;
  previews are labelled, and nothing asks you to wait for content that does
  not exist.
- **Small and legible.** Game rules are plain TypeScript under unit tests.
  The runtime dependencies are React, zustand, i18next, Capacitor and the
  reicon icon set — additions must earn their place in review.
- **Respectful defaults.** Motion, sound and haptics are user settings, not
  decisions made on your behalf.

## Privacy you can verify

This section exists because claims should be checkable.

1. **No network permission.** See
   [`android/app/src/main/AndroidManifest.xml`](android/app/src/main/AndroidManifest.xml):
   there is no `<uses-permission android:name="android.permission.INTERNET" />`.
   Without it, Android refuses every socket the app could ever open.
2. **Where your data lives.** Everything is written to local storage under
   `boredom.*` keys: settings (`boredom.settings`), statistics
   (`boredom.stats`) and one key per game (e.g. `boredom.game.2048`). The
   storage layer is [`src/state/`](src/state/) — it is deliberately boring.
3. **You can carry it and delete it.** Settings → Backup exports every
   `boredom.*` key to a plain JSON file you keep in your Documents folder,
   and imports it back on any device. Clearing the app's storage deletes
   everything; there is nowhere else for it to be.
4. **Crash reports stay home.** The only bug reporter is the app's own
   "About → error log" screen. Logs are kept on-device, shown to you, and
   cleared by you. Nothing is transmitted anywhere.

## Design: colour and accessibility

- **Four themes** — System, Light, Dark, and Black, a true-black variant
  tuned for OLED panels.
- **Six accent palettes** — teal, blue, violet, green, amber and rose. Each
  was chosen for its psychological register (balance, trust, creativity,
  rest, warmth, vitality) and verified for contrast: light-theme accents
  keep at least 4.5:1 against the paper background (WCAG AA), dark-theme
  accents at least 7:1 against ink while staying below the glare threshold
  on true black.
- **Typography** — Inter for the interface at four user-selectable sizes;
  the wordmark is the only place Barlow appears.
- **Motion** — hand-written spring animations with a global reduced-motion
  mode and a system-follow option; with motion set to Low the app becomes
  effectively static without losing any information.
- **Right-to-left** — Arabic, Persian, Hebrew and Urdu are first-class
  citizens; the interface mirrors fully, and its geometry never shifts when
  the language changes.

## Requirements and installation

- **Device:** Android 8.0 (API 26) or newer, phone-first layout.
- **Storage:** under 20 MB installed.

Until the Play Store listing goes live, releases are published on the
[GitHub Releases page](../../releases):

1. Download the latest `boredom-vX.Y.Z.apk`.
2. Install it (`adb install file.apk` works too). The app is unsigned-debug
   for pre-release builds; signed release artefacts appear alongside tagged
   versions.
3. Future updates can be installed in place; progress is preserved.

## Development

```sh
npm install
npm run dev          # develop in the browser (http://localhost:5173)
npm test             # unit tests for game logic
npm run build        # type-check + production web build
npm run locales      # validate all 39 language packs
```

### Android

Prerequisite: Android SDK (`ANDROID_HOME` set) and a recent JDK.

```sh
npm run apk          # build web assets, sync Capacitor, assemble debug APK
```

The APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`.

## Repository layout

```
src/
  games/<id>/        one folder per game: logic.ts (pure), store.ts, UI
  ui/                shared chrome: tabs, settings, about, icons, art
  platform/          PlatformBridge seam (Capacitor/native vs web)
  i18n/              language registry + i18next setup
  locales/           one JSON pack per language — the single source (39 packs)
  state/             persisted zustand stores (settings, stats)
  styles/            design tokens + global stylesheet (logical CSS, RTL-safe)
scripts/             logo/icon generators, locale checker, license generator
docs/                design mockups, screenshots, idea menu
assets/, android/    brand sources and the Capacitor Android project
```

## Versioning and releases

The version lives in a single file, [`version`](version), formatted
`<semver> <codename>` — currently `1.0.0 Sloth`. It is read at build time and
appears in About → Version. Releases are tagged from `main`; the full
checklist for signing, AAB output and store submission is
[`PLAYLAUNCH.md`](PLAYLAUNCH.md).

## Translations

`src/locales/*.json` holds one flat JSON pack per language and is the single
source of truth; `npm run locales` verifies that all 39 packs cover every
key, preserve `{{placeholders}}` and supply the plural forms each language
needs. The initial pass of the smaller packs is machine translation, and
native-speaker corrections are explicitly sought — see
[`CONTRIBUTING.md`](CONTRIBUTING.md).

## Contributing

Contributions are welcome: new games, translations and design help. The
ground rules (stay offline, keep dependencies tiny, game logic pure) are in
[`CONTRIBUTING.md`](CONTRIBUTING.md).

## Documentation

- [`PRIVACY.md`](PRIVACY.md) — the entire data policy is "none".
- [`DONATIONS.md`](DONATIONS.md) — optional support channels; the project
  accepts no sponsorship that influences what ships.
- [`PLAYLAUNCH.md`](PLAYLAUNCH.md) — release engineering checklist.
- [`docs/IDEAS.md`](docs/IDEAS.md) — the menu of future games and features.

## License

[MIT](LICENSE) © 2027 maliktr02
