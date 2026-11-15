// Re-import a listing's photos from local originals WITH the Elsewhere logo
// watermark (white wordmark, bottom-left —
// the gallery's photo counter covers the bottom-right corner). Same numbering as
// import-local-photos.mjs: line N of the paths file -> NN.jpg.
//   node scripts/watermark-local-photos.mjs <id> <paths.txt>
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";
const __dir = dirname(fileURLToPath(import.meta.url));
const REPO = join(__dir, "../..");
const [,, id, pathsArg] = process.argv;
const paths = readFileSync(pathsArg, "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const dest = join(REPO, "assets/listings", id);
mkdirSync(dest, { recursive: true });
const LOGO = join(REPO, "assets/logos/elsewhere-white.png");
const WIDTH = 0.16, MARGIN_X = 0.1, MARGIN_Y = 0.07, OPACITY = 0.6;
for (let i = 0; i < paths.length; i++) {
  const n = String(i + 1).padStart(2, "0");
  const base = await sharp(paths[i]).rotate().resize({ width: 2200, withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
  const { width, height } = base.info;
  const lw = Math.round(width * WIDTH);
  const logo = await sharp(LOGO).resize({ width: lw }).ensureAlpha().composite([{ input: Buffer.from([255, 255, 255, Math.round(255 * OPACITY)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" }]).png().toBuffer({ resolveWithObject: true });
  // Margins keep the logo inside the site's cover-crops: the gallery frame is
  // 1.6:1 and cards 1.5:1, which trim up to ~8% off the sides of 16:9 stills
  // and ~3% off the top/bottom of 3:2 photos.
  const left = Math.round(width * MARGIN_X), top = height - logo.info.height - Math.round(height * MARGIN_Y);
  await sharp(base.data).composite([{ input: logo.data, left, top }]).jpeg({ quality: 86, mozjpeg: true }).toFile(join(dest, `${n}.jpg`));
}
console.log(`${id}: ${paths.length} photos watermarked`);
