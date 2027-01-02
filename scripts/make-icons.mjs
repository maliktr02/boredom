// Regenerates assets/ (icon.png, icon-only.png, splash.png, splash-dark.png)
// from the clean vector logo family (run scripts/clean-logo.mjs first when
// boredom.svg changes), then: npx @capacitor/assets generate --android
import sharp from "sharp";
import { readFileSync, mkdirSync } from "node:fs";

const BG = { r: 0xe7, g: 0xe2, b: 0xd8 }; // paper #e7e2d8
const DARK_BG = { r: 0x1e, g: 0x21, b: 0x26 }; // dark-mode app bg #1e2126
const CANVAS = 1024;
const CONTENT = Math.round(CANVAS * 0.68); // adaptive-icon safe zone
const OFFSET = Math.round((CANVAS - CONTENT) / 2);

async function renderSvg(path, widthPx) {
  return sharp(Buffer.from(readFileSync(path)), { density: 600 })
    .resize({ width: widthPx })
    .png()
    .toBuffer();
}

const canvas = (background) =>
  sharp({ create: { width: CANVAS, height: CANVAS, channels: 4, background } });

async function main() {
  mkdirSync("assets", { recursive: true });

  // --- adaptive background + legacy icon: paper + mark (flat, no filter) --
  const mark = await renderSvg("assets/logo/mark-flat.svg", CONTENT);
  await canvas(BG)
    .composite([{ input: mark, left: OFFSET, top: OFFSET }])
    .png()
    .toFile("assets/icon.png");

  // --- adaptive foreground: mark with its own alpha (vector, no keying) ---
  await canvas({ r: 0, g: 0, b: 0, alpha: 0 })
    .composite([{ input: mark, left: OFFSET, top: OFFSET }])
    .png()
    .toFile("assets/icon-only.png");

  // --- splash: light = paper + wordmark, dark = ink + inverse wordmark ---
  const splashPx = 2732;
  const logoPx = Math.round(splashPx * 0.55);
  const [wordmark, wordmarkInverse] = await Promise.all([
    renderSvg("assets/logo/wordmark-flat.svg", logoPx),
    renderSvg("assets/logo/wordmark-inverse-flat.svg", logoPx),
  ]);
  await sharp({
    create: { width: splashPx, height: splashPx, channels: 4, background: BG },
  })
    .composite([{ input: wordmark, gravity: "centre" }])
    .png()
    .toFile("assets/splash.png");
  await sharp({
    create: { width: splashPx, height: splashPx, channels: 4, background: DARK_BG },
  })
    .composite([{ input: wordmarkInverse, gravity: "centre" }])
    .png()
    .toFile("assets/splash-dark.png");

  console.log("assets/ regenerated from vector logo");
}

main();
