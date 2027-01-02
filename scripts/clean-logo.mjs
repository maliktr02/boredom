// Extracts the 7 vector glyph paths from the original boredom.svg and
// rebuilds a clean, purely-vector logo family under assets/logo/.
// The original's shadow layers are embedded raster PNGs (banding!); they are
// replaced with a smooth feDropShadow.
//
// Output: wordmark.svg, wordmark-inverse.svg, mark.svg, mark-inverse.svg
//         src/assets/logo-data.ts (inline-able path data for React)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SRC = "boredom.svg";

const round = (n) => Math.round(n * 100) / 100;

// --- extract glyphs in document order -------------------------------------
const svg = readFileSync(SRC, "utf8");
const glyphs = []; // { x, path }
const marker = /<g transform="translate\(([\d.]+), 887\.999904\)">/g;
let m;
while ((m = marker.exec(svg))) {
  const rest = svg.slice(m.index);
  const p = rest.match(/<path (d="[^"]+")\/?>/);
  if (p) glyphs.push({ x: parseFloat(m[1]), path: p[1] });
}
if (glyphs.length !== 7) {
  console.error(`expected 7 glyphs, found ${glyphs.length}`);
  process.exit(1);
}
console.log(`extracted ${glyphs.length} glyph paths`);

// --- rebuild the group tree -------------------------------------------------
// Fold the original outer matrix into the glyph translate so all coordinates
// live in the 1536 canvas space (drop-shadow units then match the canvas).
const M = { a: 0.24, e: 109.920024, f: 587.75993 };
function outerX(innerTx) {
  return round(innerTx * M.a + M.e);
}
const BASE_Y = round(887.999904 * M.a + M.f);

function glyphsMarkup(list) {
  return list
    .map((g) => `<g transform="translate(${outerX(g.x)}, ${BASE_Y}) scale(${M.a})"><path ${g.path}/></g>`)
    .join("");
}

function buildSvg({ list, viewBox, fill, shadow }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${fill}">
${
  shadow
    ? `  <defs>
    <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="140%" color-interpolation-filters="sRGB">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="${shadow.color}" flood-opacity="${shadow.opacity}"/>
    </filter>
  </defs>
  <g filter="url(#soft-shadow)"><g>${glyphsMarkup(list)}</g></g>`
    : `  <g><g>${glyphsMarkup(list)}</g></g>`
}
</svg>`;
}

const INK = "#24282e";
const PAPER = "#e7e2d8";
const FULL_BOX = "0 0 1536 1536";

/** Render an svg, find the ink+shadow bbox manually, return it in user units.
 *  (sharp's trimOffset info is unreliable for SVG input, so we scan pixels.) */
async function userBox(svgText, density = 400) {
  const scale = density / 72; // px per user unit
  const KEY = { r: 255, g: 0, b: 255 }; // flat magenta key; anything else is ink
  const { data, info } = await sharp(Buffer.from(svgText), { density })
    .flatten({ background: "#ff00ff" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const isInk = (x, y) => {
    const i = (y * W + x) * info.channels;
    return (
      Math.abs(data[i] - KEY.r) + Math.abs(data[i + 1] - KEY.g) + Math.abs(data[i + 2] - KEY.b) >
      12 // tolerate faint shadow edges
    );
  };
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2)
    if (isInk(x, y)) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  if (maxX === 0) throw new Error("nothing rendered");
  const pad = 24; // px of breathing room around the ink+shadow
  return `${round((minX - pad) / scale)} ${round((minY - pad) / scale)} ${round((maxX - minX + pad * 2) / scale)} ${round((maxY - minY + pad * 2) / scale)}`;
}

mkdirSync("assets/logo", { recursive: true });
mkdirSync("src/assets", { recursive: true });

// --- wordmark: all 7 glyphs, tight viewBox ---------------------------------
const wmFull = buildSvg({ list: glyphs, viewBox: FULL_BOX, fill: INK, shadow: { color: "#24282e", opacity: 0.22 } });
const wmBox = await userBox(wmFull);
const wordmark = buildSvg({ list: glyphs, viewBox: wmBox, fill: INK, shadow: { color: "#24282e", opacity: 0.22 } });
writeFileSync("assets/logo/wordmark.svg", wordmark);

const wmInverse = buildSvg({ list: glyphs, viewBox: wmBox, fill: PAPER, shadow: { color: "#e7e2d8", opacity: 0.14 } });
writeFileSync("assets/logo/wordmark-inverse.svg", wmInverse);

// --- mark: first two glyphs ("bo"), square-ish viewBox ----------------------
const two = glyphs.slice(0, 2);
const markFull = buildSvg({ list: two, viewBox: FULL_BOX, fill: INK, shadow: { color: "#24282e", opacity: 0.22 } });
let markBox = await userBox(markFull);
// make it square
const markSquare = (base) => {
  const [x, y, w, h] = base.split(" ").map(Number);
  const s = Math.max(w, h);
  // keep the ink optically centred inside the square
  return `${round(x - (s - w) / 2)} ${round(y - (s - h) / 2)} ${round(s)} ${round(s)}`;
};
markBox = markSquare(markBox);
const markInverse = buildSvg({ list: two, viewBox: markBox, fill: PAPER, shadow: { color: "#e7e2d8", opacity: 0.14 } });
writeFileSync(
  "assets/logo/mark.svg",
  buildSvg({ list: two, viewBox: markBox, fill: INK, shadow: { color: "#24282e", opacity: 0.22 } }),
);
writeFileSync("assets/logo/mark-inverse.svg", markInverse);

// --- filter-free variants for raster export (sharp/librsvg paints the
// feDropShadow filter region as a grey box; browsers do not) ---------------
writeFileSync(
  "assets/logo/wordmark-flat.svg",
  buildSvg({ list: glyphs, viewBox: wmBox, fill: INK, shadow: null }),
);
writeFileSync(
  "assets/logo/wordmark-inverse-flat.svg",
  buildSvg({ list: glyphs, viewBox: wmBox, fill: PAPER, shadow: null }),
);
writeFileSync(
  "assets/logo/mark-flat.svg",
  buildSvg({ list: two, viewBox: markBox, fill: INK, shadow: null }),
);
writeFileSync(
  "assets/logo/mark-inverse-flat.svg",
  buildSvg({ list: two, viewBox: markBox, fill: PAPER, shadow: null }),
);

// --- path data for React (inline logo, stroke animation later) -------------
const data = `// generated by scripts/clean-logo.mjs — do not edit
export const LOGO_SCALE = ${M.a};
export const LOGO_TX = ${M.e};
export const LOGO_BASELINE_Y = ${BASE_Y};
export const LOGO_WORDMARK_VIEWBOX = "${wmBox}";
export const LOGO_MARK_VIEWBOX = "${markBox}";
export interface Glyph { readonly x: number; readonly d: string }
export const LOGO_GLYPHS: readonly Glyph[] = [
${glyphs.map((g) => `  { x: ${g.x}, d: ${JSON.stringify(g.path.slice(3, -1))} },`).join("\n")}
] as const;
`;
writeFileSync("src/assets/logo-data.ts", data);

console.log("wordmark viewBox:", wmBox);
console.log("mark viewBox:", markBox);

// --- verification renders ----------------------------------------------------
const TMP = "C:/Users/maliktr/AppData/Local/Temp/opencode/";
await sharp(Buffer.from(wordmark)).resize({ width: 800 }).png().toFile(TMP + "logo-clean.png");
await sharp(Buffer.from(markInverse)).resize({ width: 240 }).flatten({ background: "#24282e" }).png().toFile(TMP + "mark-dark.png");
console.log("verification renders written");
