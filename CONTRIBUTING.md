# Contributing to boredom

Thank you for helping! boredom is a small, opinionated project: fully
offline, no ads, no tracking, open source (MIT). Changes should keep those
promises.

## Ground rules

- **Stay offline.** Nothing may add network access: no analytics, no remote
  fonts, no online services, no `INTERNET` permission.
- **No new runtime dependencies** unless they are genuinely small and earn
  their place; justify every addition in the pull request.
- **Game logic is pure TypeScript.** Each game lives in `src/games/<id>/`:
  `logic.ts` (pure functions, unit-tested with Vitest), `store.ts` (zustand
  + localStorage persistence), and the component(s). UI must not contain
  game rules.
- **User-facing strings go through i18next** (`t("a.b")` keys), never
  hard-coded in components.

## Development

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest unit tests
npm run build    # tsc + vite
npm run apk      # Android debug APK (needs Android SDK)
```

## Translations

The 39 language packs in `src/locales/*.json` are the single source of truth —
edit the JSON for your language directly. The first pass of the smaller packs
is machine translation; if you are a native speaker, corrections are extremely
welcome:

1. Add `src/locales/<code>.json` (copy `en.json` as the template) and register
   the language in `src/i18n/languages.ts` and `diller.txt` when adding a new
   one.
2. Run `npm run locales` — it verifies every pack covers all keys, keeps
   `{{placeholders}}` intact, and checks plural forms.
3. Keep strings short — the UI is designed for compact labels.
4. Right-to-left languages (Arabic, Persian, Hebrew, Urdu) already work;
   mention anything you noticed that looks mirrored incorrectly.

## Adding a game

1. Create `src/games/<id>/logic.ts` with pure rules + tests
   (`src/games/<id>/logic.test.ts`).
2. Add a zustand store that persists under `boredom.game.<id>`, and report
   plays/records through `src/state/stats.ts`.
3. Build the UI; use design tokens from `src/styles/global.css`, logical CSS
   properties only (the app supports RTL), and respect
   `motionIsLow()` / the sound & haptics policy in `src/platform/sfx.ts`.
4. Register the card in `src/ui/Home.tsx`, an illustration in
   `src/ui/art.tsx`, and card/tagline strings in every pack under
   `src/locales/`.

## Style

- TypeScript strict mode; the build fails on unused code — keep it that way.
- Match the existing naming and file layout; prefer deleting code over
  adding layers.
- Animations must be tasteful and motion-settings-aware; crash-safety first
  (an offline app's only bug reporter is its own screen).

## Pull requests

- One logical change per PR; describe what and why.
- `npm run build && npm test` must pass.
- For gameplay changes, a short note on how it was tested (unit + which
  device/WebView) helps a lot.
