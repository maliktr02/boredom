// Regenerates assets/ (icon.png, icon-only.png, splash.png, splash-dark.png)
// from boredom.svg, then run: npx @capacitor/assets generate --android
//
// Launcher icon: square crop of the first two letters of the wordmark so it
// stays legible at ~48dp. Splash: the full wordmark.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const BG = { r: 0xe7, g: 0xe2, b: 0xd8 }; // #e7e2d8
const SRC = "boredom.svg";

async function wordmark() {
  const { data, info } = await sharp(SRC, { density: 300 })
    .flatten({ background: BG })
    .trim()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Flattened + trimmed wordmark as a PNG buffer (all crops derive from this). */
async function wordmarkPng() {
  return sharp(SRC, { density: 300 }).flatten({ background: BG }).trim().png().toBuffer();
}

/** X positions where ink runs start/end (only the mid-height band, so the
 *  soft drop shadow below the glyphs never counts). */
function inkColumns({ data, width, height }) {
  const y0 = Math.round(height * 0.25);
  const y1 = Math.round(height * 0.75);
  const runs = [];
  let inRun = false;
  for (let x = 0; x < width; x++) {
    let ink = false;
    for (let y = y0; y < y1; y += 2) {
      const i = (y * width + x) * 3;
      const d =
        Math.abs(data[i] - BG.r) +
        Math.abs(data[i + 1] - BG.g) +
        Math.abs(data[i + 2] - BG.b);
      if (d > 150) {
        ink = true;
        break;
      }
    }
    if (ink && !inRun) runs.push({ start: x, end: x });
    else if (ink) runs[runs.length - 1].end = x;
    inRun = ink;
  }
  // merge runs separated by thin gaps (kerned pairs like "ed")
  const merged = [];
  for (const r of runs) {
    const last = merged[merged.length - 1];
    if (last && r.start - last.end < 12) last.end = r.end;
    else merged.push({ ...r });
  }
  return merged;
}

async function main() {
  mkdirSync("assets", { recursive: true });
  const wm = await wordmark();
  const glyphs = inkColumns(wm);
  const two = glyphs.slice(0, 2);
  const cropRight = two[two.length - 1].end;
  console.log(
    `wordmark ${wm.width}x${wm.height}, ${glyphs.length} glyphs, crop at x=${cropRight}`,
  );

  // square crop over the first two glyphs (b, o), padded
  const pad = Math.round(wm.height * 0.12);
  const cropW = cropRight + pad;
  const square = Math.max(cropW, wm.height) + pad;
  const wmPng = await wordmarkPng();
  const cropBuf = await sharp(wmPng)
    .extract({ left: 0, top: 0, width: cropW, height: wm.height })
    .extend({
      top: Math.round((square - wm.height) / 2),
      bottom: Math.ceil((square - wm.height) / 2),
      left: Math.round((square - cropW) / 2),
      right: Math.ceil((square - cropW) / 2),
      background: BG,
    })
    .png()
    .toBuffer();

  // keyed version: solid ink stays opaque, bg + soft shadow turn transparent
  const px = await sharp(cropBuf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = px;
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const d =
      Math.abs(data[i] - BG.r) + Math.abs(data[i + 1] - BG.g) + Math.abs(data[i + 2] - BG.b);
    const a = Math.min(255, Math.max(0, Math.round((d - 140) * (255 / 90))));
    rgba[j] = data[i];
    rgba[j + 1] = data[i + 1];
    rgba[j + 2] = data[i + 2];
    rgba[j + 3] = a;
  }
  const keyedBuf = await sharp(rgba, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  // adaptive-icon safe zone: content spans 68% of the canvas; legacy icon,
  // adaptive background and adaptive foreground all use the SAME placement,
  // so masked launchers never clip the glyphs and nothing doubles up.
  const content = Math.round(1024 * 0.68);
  const offset = Math.round((1024 - content) / 2);
  const squareContent = await sharp(cropBuf).resize(content, content).png().toBuffer();
  const keyedContent = await sharp(keyedBuf).resize(content, content).png().toBuffer();

  const canvas = () =>
    sharp({
      create: { width: 1024, height: 1024, channels: 4, background: BG },
    });

  await canvas()
    .composite([{ input: squareContent, left: offset, top: offset }])
    .png()
    .toFile("assets/icon.png");

  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: keyedContent, left: offset, top: offset }])
    .png()
    .toFile("assets/icon-only.png");

  // --- splash: full wordmark on brand bg ---
  for (const file of ["assets/splash.png", "assets/splash-dark.png"]) {
    const logo = await sharp(wmPng)
      .resize(Math.round(2732 * 0.62), Math.round(2732 * 0.62), {
        fit: "inside",
        background: BG,
      })
      .png()
      .toBuffer();
    await sharp({ create: { width: 2732, height: 2732, channels: 4, background: BG } })
      .composite([{ input: logo, gravity: "centre" }])
      .png()
      .toFile(file);
  }

  console.log("assets/ regenerated");
}

main();
