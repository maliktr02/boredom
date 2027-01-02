import { existsSync, readFileSync, writeFileSync } from "node:fs";

/**
 * Syncs the repo-root `version` file into android/app/build.gradle.
 * "dev" or missing → leaves the gradle defaults (Play rejects versionName
 * "dev", so this only runs for real releases).
 *
 * Version code rule: major*1_000_000 + minor*1_000 + patch — monotonic as
 * long as each component stays under 1000.
 */
const raw = existsSync("version") ? readFileSync("version", "utf8").trim() : "";
// "1.0.0" or "1.0.0 Sloth" (codename ignored here; the app shows it)
const m = raw.match(/^(\d+)\.(\d+)\.(\d+)(?:\s|$)/);
if (!m) {
  console.log(`version file is "${raw || "(empty)"}" — gradle keeps its defaults`);
  process.exit(0);
}
const [major, minor, patch] = m.slice(1).map(Number);
const code = major * 1_000_000 + minor * 1_000 + patch;
const name = `${major}.${minor}.${patch}`;

const FILE = "android/app/build.gradle";
let gradle = readFileSync(FILE, "utf8");
const before = gradle;
gradle = gradle
  .replace(/versionCode \d+/, `versionCode ${code}`)
  .replace(/versionName "[^"]*"/, `versionName "${name}"`);
if (gradle === before)
  throw new Error(`${FILE}: versionCode/versionName lines not found`);
writeFileSync(FILE, gradle);
console.log(`${FILE}: versionCode ${code}, versionName ${name}`);
