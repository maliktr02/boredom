# Play Store launch checklist

Everything below must be true before a production release. Debug APKs always
work without any of it (`npm run apk`).

## Versioning

- The single source of truth is the repo-root `version` file (`x.y.z`).
  While it is empty or `dev`, the app displays `dev` and gradle keeps its
  defaults.
- `npm run sync-version` (wired into `npm run aab`) patches
  `android/app/build.gradle`: `versionName = x.y.z`,
  `versionCode = major*1 000 000 + minor*1 000 + patch`.
- `package.json` version is cosmetic; bump `version` for releases.

## Signing (one time)

```powershell
keytool -genkeypair -v -keystore android/boredom-release.keystore `
  -alias boredom -keyalg RSA -keysize 2048 -validity 10000
```

Create `android/keystore.properties` (git-ignored, never commit it):

```properties
storeFile=boredom-release.keystore
storePassword=…
keyAlias=boredom
keyPassword=…
```

Back the keystore up somewhere safe — losing it means losing the app listing.
(Play's "enroll in app signing by Google" can recover *uploads* but the
upload key still matters.)

## Build & upload

```powershell
# set version file to e.g. 1.0.0 first
npm run aab   # → android/app/build/outputs/bundle/release/app-release.aab
```

Upload via the Play Console (Production track). Closed testing requires
12 testers × 14 days before production access — start that clock early.

## Store listing (offline-app specifics)

- **Data safety form:** "No data collected" — verified by design (no network
  permission at all: see `AndroidManifest.xml`, INTERNET is deliberately
  absent).
- **Ads:** none. **Accounts:** none. **In-app purchases:** none.
- Privacy policy URL → `PRIVACY.md` rendered from the GitHub repo.
- Category: Game > Brain & Puzzle / Board.

## Release QA gate

- [ ] App boots with no INTERNET permission (WebView assets load from APK).
- [ ] First run: boot animation → welcome → tabs.
- [ ] All 39 languages render; ar/fa/he/ur mirror correctly (incl. 2048 board).
- [ ] Auto Backup: uninstall → reinstall on a backed-up device restores
      score/stats/settings (Settings → Backup covers the manual path).
- [ ] `npm test` green; debug APK smoke-tested on a physical phone.
