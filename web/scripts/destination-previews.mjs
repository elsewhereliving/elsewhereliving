// Render lightweight shaded relief for the homepage using the explorer's
// elevation grids. Live satellite tiles supply surface detail in the browser.
import fs from "node:fs/promises";
import sharp from "sharp";
const destinations = JSON.parse(await fs.readFile("src/data/destinations.json", "utf8"));
for (const {
  id,
  preview: [lon, lat, degrees],
} of destinations) {
  const prefix = "public/island/" + id;
  const { px0, py0, width, height, zoom } = JSON.parse(await fs.readFile(prefix + "-height.json", "utf8"));
  const bytes = await fs.readFile(prefix + "-height.bin");
  const grid = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2);
  const size = 640,
    pixels = Buffer.alloc(size * size * 3);
  const scale = (256 * 2 ** zoom) / 360,
    span = degrees * scale;
  const x0 = (180 + lon) * scale - px0 - span / 2,
    y0 = (180 - (180 / Math.PI) * Math.asinh(Math.tan((lat * Math.PI) / 180))) * scale - py0 - span / 2;
  const sample = (x, y) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : grid[Math.floor(x) + Math.floor(y) * width] / 10;
  const city = id === "bangkok" || id === "dubai";
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = x0 + (i * span) / size,
        y = y0 + (j * span) / size,
        h = sample(x, y);
      const slope = sample(x + 3, y + 3) - sample(x - 3, y - 3);
      const light = 1 + Math.tanh(slope / (city ? 12 : 40 * 2 ** (13 - zoom))) * 0.48;
      const shade = Math.min(1, h / Math.max(1, 2 ** (13 - zoom) * 500));
      const shore =
        h <= 0 &&
        [
          [-9, 0],
          [9, 0],
          [0, -9],
          [0, 9],
        ].some(([dx, dy]) => sample(x + dx, y + dy) > 0);
      const rgb = city
        ? [158 * light, 171 * light, 154 * light]
        : h <= 0
          ? shore
            ? [48, 146, 154]
            : [21, 79, 106]
          : [(91 + shade * 65) * light, (120 + shade * 33) * light, (76 + shade * 18) * light];
      rgb.forEach((v, c) => (pixels[(j * size + i) * 3 + c] = Math.min(255, v)));
    }
  await sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 86 })
    .toFile(prefix + "-map.webp");
}
