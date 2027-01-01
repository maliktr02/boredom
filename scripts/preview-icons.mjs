import sharp from "sharp";
const TMP = "C:/Users/maliktr/AppData/Local/Temp/opencode/";
const bg = await sharp("assets/icon.png").resize(216, 216).png().toBuffer();
const fg = await sharp("assets/icon-only.png").resize(216, 216).png().toBuffer();
const comp = await sharp(bg).composite([{ input: fg, blend: "over" }]).png().toBuffer();
await sharp(comp).resize(160, 160).png().toFile(TMP + "icon-flat.png");
const mask = Buffer.from('<svg width="216" height="216"><circle cx="108" cy="108" r="108" fill="white"/></svg>');
const masked = await sharp(comp).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
await sharp(masked).flatten({ background: "#777777" }).resize(160, 160).png().toFile(TMP + "icon-circle.png");
await sharp("assets/splash.png").resize(200).png().toFile(TMP + "splash-check.png");
console.log("ok");

