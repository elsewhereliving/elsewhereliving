// Removes original listing photos from the build output that nothing needs at
// runtime, keeping the deployment under Cloudflare Pages' 20,000-file limit.
//
// Pages serve the optimized WebP variants (see scripts/optimize-images.mjs) —
// cards, the gallery and its full-screen zoom all go through optImg(), and the
// `og:image` / `twitter:image` social-preview tags point at the generated
// ~1200px `-og.jpg` cover variants (WhatsApp drops previews over ~600 KB).
// Normally nothing references an original anymore; the keep-set below exists
// for whatever still does.
//
// Rather than re-deriving which photo that is from the content JSON (which can
// drift from what was actually built), the keep-set is read back out of the
// generated HTML: whatever the pages really reference is what ships.
//
// Runs after `astro build` (see package.json "build"). It only ever touches
// dist/ — the source photos under /assets are never modified.
//
// Safety invariant: an original is deleted ONLY if it is unreferenced AND both
// of its WebP variants exist in the output. If a conversion failed, the
// original stays, so this cannot turn a working image into a broken one.
import { readdir, stat, unlink, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const IMG = path.join(DIST, "_img");
const LISTING_ASSETS = path.join(DIST, "assets", "listings");
const WIDTHS = [480, 1366];
const LIMIT = 20000;

if (!existsSync(DIST)) {
  console.error("prune: no dist/ — run astro build first");
  process.exit(1);
}

async function* walk(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const s = await stat(full).catch(() => null);
    if (s?.isDirectory()) yield* walk(full);
    else if (s?.isFile()) yield full;
  }
}

// Every /assets/ image the built pages actually point at.
//
// `onerror` fallbacks are stripped first: those name the original purely as a
// backstop for a missing WebP, so counting them would keep every photo and
// defeat the pruning. Hydration data in <astro-island props="…"> is likewise
// not a reference — it is HTML-escaped (&quot;), so it never matches here, and
// the client maps those paths through optImg() to the WebPs anyway.
async function referencedPaths() {
  const refs = new Set();
  const add = (p) => { if (p.startsWith("/assets/")) refs.add(decodeURI(p.split("?")[0])); };

  for await (const file of walk(DIST)) {
    if (!file.endsWith(".html")) continue;
    const html = (await readFile(file, "utf8")).replace(/\sonerror="[^"]*"/gi, "");

    for (const m of html.matchAll(/<meta[^>]+content="https:\/\/elsewhere\.living(\/[^"]+)"/gi)) add(m[1]);
    for (const m of html.matchAll(/<(?:img|source)[^>]+?\ssrc="([^"]+)"/gi)) add(m[1]);
    for (const m of html.matchAll(/\ssrcset="([^"]+)"/gi)) {
      for (const c of m[1].split(",")) add(c.trim().split(/\s+/)[0] ?? "");
    }
    for (const m of html.matchAll(/url\((['"]?)([^)'"]+)\1\)/gi)) add(m[2]);
  }
  return refs;
}

const referenced = await referencedPaths();
let removed = 0, keptReferenced = 0, keptUnoptimized = 0, bytes = 0;

for await (const file of walk(LISTING_ASSETS)) {
  if (!/\.jpe?g$/i.test(file)) continue; // only JPGs are fully covered by the WebP pipeline

  const webPath = "/" + path.relative(DIST, file).split(path.sep).join("/");
  if (referenced.has(webPath)) { keptReferenced++; continue; }

  const base = webPath.replace(/\.(jpe?g)$/i, "");
  const hasAllVariants = WIDTHS.every((w) =>
    existsSync(path.join(IMG, ...`${base}-${w}.webp`.split("/").filter(Boolean)))
  );
  if (!hasAllVariants) { keptUnoptimized++; continue; }

  const s = await stat(file).catch(() => null);
  await unlink(file);
  removed++;
  bytes += s?.size ?? 0;
}

// Listing folders often hold more photos than their gallery shows (shots left
// out on import, replaced covers, retired listings). Their WebP variants are
// generated anyway, but no page can ever request them. Drop a photo's -480 /
// -1366 variants when its path is mentioned NOWHERE in the built HTML/JS —
// broader than `referenced` above on purpose: it counts hydration props,
// onerror fallbacks and inline data too, so anything a page could map through
// optImg() at runtime is kept. -og.jpg covers are left alone.
const mentioned = new Set();
for await (const file of walk(DIST)) {
  if (!/\.(html|js|mjs|json)$/i.test(file)) continue;
  const text = (await readFile(file, "utf8")).replace(/&quot;/g, '"').replace(/\\\//g, "/");
  // Pages name a photo either by its original path or by a variant path
  // (/_img/…-1366.webp, -480.webp, -og.jpg) — reduce both to the extensionless base.
  const addBase = (b) => { try { mentioned.add(decodeURI(b)); } catch { mentioned.add(b); } };
  for (const m of text.matchAll(/\/_img(\/assets\/listings\/[^"'\s<>&)]+?)-(?:480|1366|og)\.(?:webp|jpe?g)/gi)) addBase(m[1]);
  for (const m of text.matchAll(/(?<!\/_img)(\/assets\/listings\/[^"'\s<>&)]+?)\.(?:jpe?g|png|webp)/gi)) addBase(m[1]);
}
let variantsRemoved = 0;
for await (const file of walk(path.join(IMG, "assets", "listings"))) {
  if (path.basename(file) === ".DS_Store") { await unlink(file); continue; }
  const m = file.match(/^(.*)-(480|1366)\.webp$/);
  if (!m) continue;
  const base = "/" + path.relative(IMG, m[1]).split(path.sep).join("/");
  if (mentioned.has(base)) continue;
  await unlink(file);
  variantsRemoved++;
}
console.log(`prune: removed ${variantsRemoved} WebP variants of photos no page uses`);

let total = 0;
for await (const _ of walk(DIST)) total++;

console.log(
  `prune: removed ${removed} unreferenced originals (${(bytes / 1024 ** 3).toFixed(2)} GB), ` +
  `kept ${keptReferenced} referenced` +
  (keptUnoptimized ? `, kept ${keptUnoptimized} lacking WebP variants` : "")
);
console.log(`prune: ${total} files in dist (Cloudflare Pages limit ${LIMIT})`);

// When the R2 settings are present, scripts/upload-r2.mjs (next build step)
// moves dist/_img/ to R2 and deletes it, so only the rest of dist/ deploys.
// Check the limit against what will actually ship, not against _img.
const R2_VARS = ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "PUBLIC_MEDIA_BASE"];
const r2 = R2_VARS.every((k) => String(process.env[k] || "").trim());
let deployed = total;
if (r2) {
  let imgFiles = 0;
  for await (const _ of walk(IMG)) imgFiles++;
  deployed = total - imgFiles;
  console.log(`prune: R2 configured — dist/_img/ (${imgFiles} files) moves to R2; ${deployed} files will deploy`);
}

if (deployed > LIMIT) {
  console.error(
    "prune: FAIL — still over the file limit; the deploy would be rejected" +
    (r2 ? "" : " (locally this is expected without the R2 settings: images ship via R2 on Cloudflare)")
  );
  process.exit(1);
}
