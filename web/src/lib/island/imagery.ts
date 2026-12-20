// Satellite tile sources, shared by the 3D explorer and the homepage previews.
// With an ArcGIS Location Platform key (PUBLIC_ARCGIS_KEY in Cloudflare), tiles
// come from Esri's keyed static tiles service: 512 px tiles, so one tile one
// level up covers four 256 px tiles at the same sharpness. Callers fall back to
// the public tiles when a keyed tile fails or no key is set.
export const ARCGIS_KEY = String(import.meta.env.PUBLIC_ARCGIS_KEY || "");
export const PUBLIC_TILE_URL = (z: number, x: number, y: number) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
export const KEYED_TILE_URL = (z: number, x: number, y: number) =>
  `https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/imagery/static/tile/${z}/${y}/${x}?token=${encodeURIComponent(ARCGIS_KEY)}`;
