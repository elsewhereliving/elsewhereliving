import { ARCGIS_KEY, KEYED_TILE_URL, PUBLIC_TILE_URL } from "./island/imagery";
export function loadDestinationPreviews() {
  const tiles = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        tiles.unobserve(target);
        const [lon, lat, degrees, zoom] = JSON.parse(target.getAttribute("data-preview")!);
        const scale = (256 * 2 ** zoom) / 360,
          span = degrees * scale;
        const x = (lon + 180) * scale - span / 2,
          y = (180 - (180 / Math.PI) * Math.asinh(Math.tan((lat * Math.PI) / 180))) * scale - span / 2;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = Math.ceil(span);
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        const jobs = [];
        // Keyed 512 px tiles one level up cover four public 256 px tiles.
        const size = ARCGIS_KEY ? 512 : 256;
        const tile = (src: string, i: number, j: number, s: number) => {
          const img = new Image();
          img.src = src;
          return img.decode().then(() => ctx.drawImage(img, i * s - Math.floor(x), j * s - Math.floor(y), s, s));
        };
        const publicTile = (i: number, j: number) =>
          tile(PUBLIC_TILE_URL(zoom, i, j), i, j, 256);
        for (let j = Math.floor(y / size); j * size < y + span; j++)
          for (let i = Math.floor(x / size); i * size < x + span; i++) {
            if (!ARCGIS_KEY) {
              jobs.push(publicTile(i, j));
              continue;
            }
            jobs.push(
              tile(KEYED_TILE_URL(zoom - 1, i, j), i, j, 512).catch(() =>
                Promise.all([0, 1, 2, 3].map((k) => publicTile(2 * i + (k % 2), 2 * j + (k >> 1)))),
              ),
            );
          }
        Promise.all(jobs)
          .then(() => target.append(canvas))
          .catch(() => {
            /* Keep the local relief map. */
          });
      }
    },
    { rootMargin: "260px 100px" },
  );
  document.querySelectorAll("[data-preview]").forEach((card) => tiles.observe(card));
}
