// Generates optimized WebP variants of the local photos so pages load fast.
// Output: web/public/_img/<original path>-<width>.webp  (480 = cards/thumbs,
// 1366 = main gallery frame). Idempotent — skips variants already generated.
// Run via `npm run images` (also runs automatically before build).
//
// Work is spread across all CPU cores: a cold run (e.g. Cloudflare Pages, where
// public/_img is gitignored and every build starts empty) has to generate
// thousands of variants, and doing them one-at-a-time overran Cloudflare's build
// time limit. Each variant is an independent Sharp call, so we run a pool of
// them concurrently — one libvips thread per call so the pool, not libvips,
// saturates the cores.
import sharp from "sharp";
import { readdir, mkdir, stat, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import os from "node:os";
import path from "node:path";

sharp.concurrency(1); // one thread per call; we parallelize across calls below

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const OUT = path.join(PUBLIC, "_img");
const SOURCES = ["assets/listings", "assets/imagery"];
const WIDTHS = [480, 1366];
const EXT = /\.(jpe?g|png)$/i;

async function* walk(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    // follow symlinks (public/assets is a symlink into the repo)
    const s = await stat(full).catch(() => null);
    if (s?.isDirectory()) yield* walk(full);
    else if (s?.isFile() && EXT.test(e.name)) yield full;
  }
}

// 1. Collect every variant that still needs generating (skip existing = cached).
const tasks = [];
let skipped = 0;
for (const sub of SOURCES) {
  for await (const file of walk(path.join(PUBLIC, sub))) {
    const rel = path.relative(PUBLIC, file).replace(EXT, "");
    for (const w of WIDTHS) {
      const out = path.join(OUT, `${rel}-${w}.webp`);
      if (existsSync(out)) { skipped++; continue; }
      tasks.push({ kind: "webp", src: file, out, width: w });
    }
  }
}

// Social-share (og:image) variants — cover photos only. WhatsApp silently
// drops link-preview images over ~600 KB and several covers are multi-MB
// originals, so each listing/rental cover gets a JPEG (webp isn't reliably
// rendered by every scraper) at /_img/<path>-og.jpg.
//
// Every share variant is cropped to exactly OG_W×OG_H (the 1.91:1 card size
// every scraper expects) rather than "1200 wide, whatever height falls out":
// the covers are a mix of landscape, square and portrait originals, and the
// odd ones either rendered as a small thumbnail or as no image at all. A fixed
// size also lets Base.astro declare og:image:width/height, so a scraper can
// lay the card out on first sight instead of showing nothing while it
// downloads the file — the usual reason a freshly shared link has no photo.
const OG_W = 1200, OG_H = 630;
// Site-wide default plus page-specific share cards (already 1200×630, logo baked in).
const covers = new Map([["/assets/imagery/og-image.jpg", ""], ["/assets/imagery/og-development-centred.jpg", ""], ["/assets/imagery/og-invest.jpg", ""]]);
for (const coll of ["listings", "rentals"]) {
  const dir = path.join(ROOT, "src", "content", coll);
  for (const name of (await readdir(dir).catch(() => [])).filter((n) => n.endsWith(".json"))) {
    try {
      const { image, imageFocal } = JSON.parse(await readFile(path.join(dir, name), "utf8"));
      if (typeof image === "string" && image.startsWith("/assets/")) covers.set(image, imageFocal || "");
    } catch { /* unreadable record — the build proper will report it */ }
  }
}
// Link previews for the 3D destination pages.
for (const { photo } of JSON.parse(await readFile(path.join(ROOT, "src", "data", "destinations.json"), "utf8")))
  if (photo && !covers.has(photo)) covers.set(photo, "");
let ogSkipped = 0;
for (const [cover, focal] of covers) {
  const src = path.join(PUBLIC, "." + cover);
  const out = path.join(OUT, cover.replace(/^\//, "").replace(EXT, "") + "-og.jpg");
  if (existsSync(out)) { ogSkipped++; continue; }
  if (!existsSync(src)) continue;
  tasks.push({ kind: "og", src, out, focal });
}

// Crop window for the share variant, honouring the record's imageFocal (the
// same "50% 31%" object-position the cards use) so the crop keeps whatever the
// cover was framed around. Defaults to centre.
function focalCrop(width, height, focal) {
  const m = /^\s*(-?[\d.]+)%\s+(-?[\d.]+)%\s*$/.exec(focal || "");
  const fx = m ? Math.min(1, Math.max(0, Number(m[1]) / 100)) : 0.5;
  const fy = m ? Math.min(1, Math.max(0, Number(m[2]) / 100)) : 0.5;
  const scale = Math.max(OG_W / width, OG_H / height);
  const rw = Math.max(OG_W, Math.round(width * scale));
  const rh = Math.max(OG_H, Math.round(height * scale));
  return {
    resize: { width: rw, height: rh },
    extract: { left: Math.round((rw - OG_W) * fx), top: Math.round((rh - OG_H) * fy), width: OG_W, height: OG_H },
  };
}

// 2. Pre-create the output directories once (cheaper than per-task mkdir).
for (const d of new Set(tasks.map((t) => path.dirname(t.out)))) {
  await mkdir(d, { recursive: true });
}

// 3. Run the tasks through a pool sized to the available cores.
const CONCURRENCY = Math.max(2, os.availableParallelism?.() ?? os.cpus().length);
let made = 0, ogMade = 0, failed = 0, next = 0;
async function worker() {
  for (let t = tasks[next++]; t; t = tasks[next++]) {
    try {
      if (t.kind === "webp") {
        await sharp(t.src).resize({ width: t.width, withoutEnlargement: true }).webp({ quality: 72 }).toFile(t.out);
        made++;
      } else {
        const meta = await sharp(t.src).metadata();
        const swap = (meta.orientation ?? 1) >= 5; // EXIF-rotated: metadata is pre-rotation
        const { resize, extract } = focalCrop(swap ? meta.height : meta.width, swap ? meta.width : meta.height, t.focal);
        await sharp(t.src).rotate().resize(resize).extract(extract)
          .flatten({ background: "#ffffff" }).jpeg({ quality: 76 }).toFile(t.out);
        ogMade++;
      }
    } catch (err) {
      failed++;
      console.warn("skip", path.relative(OUT, t.out), String(err.message || err));
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

console.log(`images: ${made} generated, ${skipped} cached, ${failed} failed (concurrency ${CONCURRENCY})`);
console.log(`og images: ${ogMade} generated, ${ogSkipped} cached`);
