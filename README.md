<div align="center">

# 🎲 boredom

**Classic board & mind games — completely offline.**

[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![platform: Android](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)](#-android)
[![100% offline](https://img.shields.io/badge/100%25_offline-no_INTERNET_permission-2f6f6a)](PRIVACY.md)
[![no ads · no accounts](https://img.shields.io/badge/ads_none·accounts_none-critical)](#-principles)
[![39 languages](https://img.shields.io/badge/languages-39-informational)](CONTRIBUTING.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

*One download. No account, no ads, no tracking — ever.*

</div>

---

boredom is a single, quiet hub for the games that outlived every trend:
sliding tiles, grids of logic, boards of patience. It is built for the train,
the waiting room, and the airplane — everywhere a "classic game" belongs and a
data plan does not. The Android manifest never requests the `INTERNET`
permission; the claim of offline operation is verifiable, not promised.

## 📸 Screenshots

| 🎯 Play | 🧩 2048 | ⚙️ Settings |
| :---: | :---: | :---: |
| ![Home](docs/screenshots/home.png) | ![2048](docs/screenshots/game-2048.png) | ![Settings](docs/screenshots/settings.png) |

| 🌙 Dark & violet accent | 🌍 Right-to-left (Arabic) |
| :---: | :---: |
| ![Dark](docs/screenshots/settings-dark.png) | ![RTL](docs/screenshots/home-rtl.png) |

## 🕹️ Games

**2048** is fully playable today: swipe or keyboard, undo, best-score
records, win celebrations, and per-game statistics — all stored on the
device. Five more classics are in line behind it: **Sudoku**, **Minesweeper**,
**Chess** (offline AI plus local two-player), **Mahjong solitaire**, and
**Battleship**. The long-term menu of candidates — solitaire, Reversi,
Nonogram, backgammon and friends — lives in
[`docs/IDEAS.md`](docs/IDEAS.md).

## 🧭 Principles

- 📴 **Genuinely offline.** No network access exists to be audited — the
  permission is simply absent.
- 🚫 **No ads, no accounts, no analytics, no in-app purchases.** The entire
  data policy is [`PRIVACY.md`](PRIVACY.md): "none".
- 🎨 **Considered color.** Four themes (System, Light, Dark, and a true-black
  Black for OLED panels) cross six accent palettes — teal, blue, violet,
  green, amber, rose — chosen for their psychological register (calm, trust,
  creativity, rest, warmth, vitality) and verified for WCAG-safe contrast on
  both paper and ink backgrounds.
- 🌍 **39 languages**, including full right-to-left support for Arabic,
  Persian, Hebrew and Urdu; interface geometry never shifts when you change
  language.
- ♿ **Respectful by default.** Reduced-motion mode, four text sizes, optional
  haptics, and hand-written spring animations that never fight the setting.
- 🔧 **Plain, tested logic.** Game rules are pure TypeScript under unit
  tests; progress lives in local storage and exports to a file in two taps.

## 🛠️ Development

```sh
npm install
npm run dev          # develop in the browser (http://localhost:5173)
npm test             # unit tests for game logic
npm run build        # type-check + production web build
npm run locales      # validate all 39 language packs
```

## 🤖 Android

Prerequisite: Android SDK (`ANDROID_HOME` set) and a recent JDK.

```sh
npm run apk          # build web assets, sync Capacitor, assemble debug APK
```

The APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`. For versioning,
signing, AAB output and the store listing, see
[`PLAYLAUNCH.md`](PLAYLAUNCH.md).

## 🗂️ Repository layout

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

## 🤝 Contributing

Contributions are welcome — new games, translations, and design help. See
[`CONTRIBUTING.md`](CONTRIBUTING.md). Translations start as machine
translations; native-speaker corrections are especially valued.

## 📚 Documentation

- [`PRIVACY.md`](PRIVACY.md) — the entire data policy is "none".
- [`DONATIONS.md`](DONATIONS.md) — optional support channels.
- [`PLAYLAUNCH.md`](PLAYLAUNCH.md) — release engineering checklist.
- [`docs/IDEAS.md`](docs/IDEAS.md) — the menu of future games and features.

## 📄 License

[MIT](LICENSE) © 2027 maliktr02
