// check-locales — validates src/locales/*.json (the single source of truth):
// key parity with en, placeholder integrity, plural coverage, non-empty values.
// Run: npm run locales
import { readFileSync, readdirSync } from "node:fs";

const SRC = "src/locales";
const en = JSON.parse(readFileSync(`${SRC}/en.json`, "utf8"));
const enKeys = Object.keys(en);
const files = readdirSync(SRC).filter((f) => f.endsWith(".json"));
const declared = readFileSync("src/i18n/languages.ts", "utf8");
const codes = [...declared.matchAll(/\{\s*code:\s*"([^"]+)"/g)].map((m) => m[1]);

const problems = [];
const fail = (lng, msg) => problems.push(`${lng}: ${msg}`);

// every declared language must ship a pack
for (const code of codes) {
  if (!files.includes(`${code}.json`)) fail(code, "no locale file");
}
for (const file of files) {
  const lng = file.replace(".json", "");
  if (!codes.includes(lng) && lng !== "en") fail(lng, "pack not declared in languages.ts");
  const dict = JSON.parse(readFileSync(`${SRC}/${file}`, "utf8"));
  for (const key of enKeys) {
    if (key.endsWith("_one") || key.endsWith("_other")) continue;
    const v = dict[key];
    if (v === undefined) fail(lng, `missing key ${key}`);
    else if (!v.trim()) fail(lng, `empty value for ${key}`);
    else {
      for (const ph of en[key].matchAll(/\{\{(\w+)\}\}/g)) {
        if (!v.includes(`{{${ph[1]}}}`)) fail(lng, `${key} lost placeholder {{${ph[1]}}}`);
      }
    }
  }
  for (const key of Object.keys(dict)) {
    if (key in en) continue;
    // CLDR plural variants of a known pluralized base key are fine
    const base = key.replace(/_(zero|one|two|few|many|other)$/, "");
    if (base !== key && base in en) continue;
    fail(lng, `unknown key ${key}`);
  }
  // i18next needs at least the "other" plural for every pluralized key
  for (const key of enKeys.filter((k) => k.endsWith("_other"))) {
    if (!(key in dict)) fail(lng, `missing plural ${key}`);
  }
  // every pack ships the base pluralized key too
  for (const key of enKeys.filter((k) => k.endsWith("_one"))) {
    const base = key.slice(0, -"_one".length);
    if (!(base in dict)) fail(lng, `missing plural base ${base}`);
  }
}
if (problems.length) {
  console.error(`locales: ${problems.length} problem(s)`);
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log(`locales: ${files.length} languages × ${enKeys.length} keys OK`);
