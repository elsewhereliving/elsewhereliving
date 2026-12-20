// Bakes a destination elevation grid used by the /island/ 3D experiment.
//
// Source: AWS Open Data "Terrain Tiles" (Terrarium encoding) — SRTM on land
// plus GEBCO/ETOPO bathymetry offshore, so the shallow reefs get real depth.
// Output: public/island/<id>-height.bin (Int16, decimetres, row-major, north
// row first) + <id>-height.json (Web-Mercator pixel bounds at ZOOM).
//
// Run once: node scripts/bake-island-terrain.mjs [destination id]
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const destinations = JSON.parse(
  await fs.readFile(new URL("../src/data/destinations.json", import.meta.url), "utf8"),
);
const { id, zoom: ZOOM, bbox: BBOX } = destinations.find((d) => d.id === (process.argv[2] || "samui"));
const OUT = path.resolve("public/island");

const lon2px = (lon, z) => ((lon + 180) / 360) * 256 * 2 ** z;
const lat2px = (lat, z) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256 * 2 ** z;
};

const px0 = Math.floor(lon2px(BBOX.west, ZOOM));
const px1 = Math.ceil(lon2px(BBOX.east, ZOOM));
const py0 = Math.floor(lat2px(BBOX.north, ZOOM));
const py1 = Math.ceil(lat2px(BBOX.south, ZOOM));
const W = px1 - px0,
  H = py1 - py0;

const tx0 = Math.floor(px0 / 256),
  tx1 = Math.floor((px1 - 1) / 256);
const ty0 = Math.floor(py0 / 256),
  ty1 = Math.floor((py1 - 1) / 256);

const heights = new Int16Array(W * H);
for (let ty = ty0; ty <= ty1; ty++) {
  for (let tx = tx0; tx <= tx1; tx++) {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${tx}/${ty}.png`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    const { data, info } = await sharp(Buffer.from(await res.arrayBuffer()))
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let y = 0; y < 256; y++) {
      const gy = ty * 256 + y - py0;
      if (gy < 0 || gy >= H) continue;
      for (let x = 0; x < 256; x++) {
        const gx = tx * 256 + x - px0;
        if (gx < 0 || gx >= W) continue;
        const i = (y * info.width + x) * 3;
        const m = data[i] * 256 + data[i + 1] + data[i + 2] / 256 - 32768;
        heights[gy * W + gx] = Math.max(-32000, Math.min(32000, Math.round(m * 10)));
      }
    }
    process.stdout.write(".");
  }
}

await fs.mkdir(OUT, { recursive: true });
await fs.writeFile(path.join(OUT, id + "-height.bin"), Buffer.from(heights.buffer));
let min = Infinity,
  max = -Infinity;
for (const h of heights) {
  if (h < min) min = h;
  if (h > max) max = h;
}
const meta = {
  zoom: ZOOM,
  px0,
  py0,
  width: W,
  height: H,
  unit: "decimetre",
  min: min / 10,
  max: max / 10,
  bbox: BBOX,
  source: "AWS Terrain Tiles (Terrarium): SRTM, GEBCO, ETOPO1 — see registry.opendata.aws/terrain-tiles",
};
await fs.writeFile(path.join(OUT, id + "-height.json"), JSON.stringify(meta, null, 2));
console.log(`\n${W}×${H} grid, ${meta.min} m … ${meta.max} m`);
