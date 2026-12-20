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
        for (let j = Math.floor(y / 256); j * 256 < y + span; j++)
          for (let i = Math.floor(x / 256); i * 256 < x + span; i++) {
            const img = new Image();
            img.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${j}/${i}`;
            jobs.push(
              img.decode().then(() => ctx.drawImage(img, i * 256 - Math.floor(x), j * 256 - Math.floor(y))),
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
