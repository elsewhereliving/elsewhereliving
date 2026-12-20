// Uploads the optimized images in dist/_img/ to the Cloudflare R2 media bucket
// and, once every file is safely in R2, removes dist/_img/ so the Cloudflare
// Pages deployment only contains the pages and non-photo assets (~600 files
// instead of ~19,000).
//
// Runs at the end of `npm run build` (after scripts/prune-dist-originals.mjs).
//
// Needs ALL of these (set in Cloudflare Pages → Settings → Variables and
// Secrets, for Production and Preview):
//   R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, PUBLIC_MEDIA_BASE
// If any is missing, the script logs a note and exits 0, leaving dist/_img/
// in place — the safe default for local development, where images are served
// from /_img/ on the site itself (PUBLIC_MEDIA_BASE unset).
//
// Incremental: existing objects under _img/ are listed first, and a local file
// is uploaded only when it is missing in R2 or its MD5 differs from the
// object's ETag (single-part uploads, so ETag == MD5). Photos replaced under
// the same name therefore get re-uploaded.
//
// Never deletes anything from R2. If any upload still fails after retries, the
// script exits non-zero so the build fails instead of deploying pages whose
// images point at files that are not in R2.

import { readdir, readFile, rm, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const IMG = path.join(DIST, "_img");
const PREFIX = "_img/";
const CONCURRENCY = 24;
const ATTEMPTS = 5;
const CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800";
const REQUIRED = ["R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "PUBLIC_MEDIA_BASE"];

const missing = REQUIRED.filter((k) => !String(process.env[k] || "").trim());
if (missing.length) {
  console.log(`upload-r2: ${missing.join(", ")} not set — skipping R2 upload, keeping dist/_img/ in the deployment`);
  process.exit(0);
}

if (!existsSync(DIST)) {
  console.error("upload-r2: no dist/ — run astro build first");
  process.exit(1);
}
if (!existsSync(IMG)) {
  console.log("upload-r2: no dist/_img/ — nothing to upload");
  process.exit(0);
}

const { S3Client, PutObjectCommand, ListObjectsV2Command } = await import("@aws-sdk/client-s3");

const Bucket = process.env.R2_BUCKET;
const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
  maxAttempts: 3,
});

const contentType = (file) =>
  /\.webp$/i.test(file) ? "image/webp"
  : /\.jpe?g$/i.test(file) ? "image/jpeg"
  : /\.png$/i.test(file) ? "image/png"
  : /\.avif$/i.test(file) ? "image/avif"
  : "application/octet-stream";

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else if (e.isFile()) yield full;
  }
}

async function listRemote() {
  const remote = new Map();
  let token;
  do {
    const r = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: PREFIX, ContinuationToken: token }));
    for (const o of r.Contents || []) {
      remote.set(o.Key, { size: o.Size, etag: String(o.ETag || "").replace(/^W\//, "").replace(/"/g, "").toLowerCase() });
    }
    token = r.IsTruncated ? r.NextContinuationToken : undefined;
  } while (token);
  return remote;
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function countFiles(dir) {
  let n = 0;
  for await (const _ of walk(dir)) n++;
  return n;
}

try {
  const started = Date.now();
  const remote = await listRemote();

  const files = [];
  for await (const f of walk(IMG)) {
    if (path.basename(f) === ".DS_Store") continue;
    files.push(f);
  }

  let uploaded = 0, upToDate = 0, failed = 0, bytes = 0, next = 0;
  const failures = [];

  async function worker() {
    for (let i = next++; i < files.length; i = next++) {
      const file = files[i];
      const key = PREFIX + path.relative(IMG, file).split(path.sep).join("/");
      try {
        const body = await readFile(file);
        const md5 = createHash("md5").update(body).digest("hex");
        const r = remote.get(key);
        if (r && r.etag === md5 && r.size === body.length) { upToDate++; continue; }

        let lastErr;
        for (let a = 0; a < ATTEMPTS; a++) {
          try {
            await s3.send(new PutObjectCommand({
              Bucket, Key: key, Body: body,
              ContentType: contentType(file),
              CacheControl: CACHE_CONTROL,
            }));
            lastErr = null;
            break;
          } catch (err) {
            lastErr = err;
            await sleep(500 * 2 ** a);
          }
        }
        if (lastErr) throw lastErr;
        uploaded++;
        bytes += body.length;
      } catch (err) {
        failed++;
        failures.push(`${key}: ${err?.name || ""} ${err?.$metadata?.httpStatusCode || ""} ${err?.message || ""}`.trim());
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(
    `upload-r2: ${files.length} files in dist/_img — ${upToDate} already up to date in R2, ` +
    `${uploaded} uploaded (${(bytes / 1024 ** 2).toFixed(1)} MB), ${failed} failed, ` +
    `${((Date.now() - started) / 1000).toFixed(1)}s`
  );

  if (failed) {
    for (const f of failures.slice(0, 20)) console.error("upload-r2: FAILED", f);
    console.error("upload-r2: aborting the build — dist/_img/ kept, nothing deployed");
    process.exit(1);
  }

  await rm(IMG, { recursive: true, force: true });
  console.log(`upload-r2: removed dist/_img/ — ${await countFiles(DIST)} files left in dist for Cloudflare Pages`);
} catch (err) {
  console.error("upload-r2: error —", err?.name || "", err?.$metadata?.httpStatusCode || "", err?.message || err);
  process.exit(1);
}
