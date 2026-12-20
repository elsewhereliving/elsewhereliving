// /island/ experiment — terrain, imagery and water for the 3D Koh Samui.
//
// World space is metres on a local Web-Mercator plane centred on the island:
// +x east, +z south, +y up. Heights come from the baked grid in
// public/island/ (see scripts/bake-island-terrain.mjs), imagery is Esri World
// Imagery streamed at runtime and draped in the same Mercator grid, so the two
// line up pixel-for-pixel.
import * as THREE from "three";
import { ARCGIS_KEY, KEYED_TILE_URL, PUBLIC_TILE_URL } from "./imagery";

export interface HeightMeta {
  zoom: number;
  px0: number;
  py0: number;
  width: number;
  height: number;
}

export const lon2px = (lon: number, z: number) => ((lon + 180) / 360) * 256 * 2 ** z;
export const lat2px = (lat: number, z: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * 256 * 2 ** z;
};
const py2lat = (py: number, z: number) => {
  const n = Math.PI - (2 * Math.PI * py) / (256 * 2 ** z);
  return (180 / Math.PI) * Math.atan(Math.sinh(n));
};

/** Vertical exaggeration: Samui's hills read flat from altitude at 1:1. */
export const EXAG = 1.85;

export class HeightField {
  readonly mpp: number;
  readonly halfX: number;
  readonly halfZ: number;
  private cx: number;
  private cy: number;

  constructor(
    readonly meta: HeightMeta,
    private data: Int16Array,
  ) {
    this.cx = meta.px0 + meta.width / 2;
    this.cy = meta.py0 + meta.height / 2;
    const lat = py2lat(this.cy, meta.zoom);
    this.mpp = (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** meta.zoom;
    this.halfX = (meta.width * this.mpp) / 2;
    this.halfZ = (meta.height * this.mpp) / 2;
  }

  toWorld(lat: number, lon: number) {
    const z = this.meta.zoom;
    return { x: (lon2px(lon, z) - this.cx) * this.mpp, z: (lat2px(lat, z) - this.cy) * this.mpp };
  }

  /** Web-Mercator pixel coordinate of a world point at tile zoom Z. */
  mercPx(x: number, z: number, Z: number): [number, number] {
    const s = 2 ** (Z - this.meta.zoom);
    return [(x / this.mpp + this.cx) * s, (z / this.mpp + this.cy) * s];
  }

  /** Real elevation in metres (bilinear); open sea outside the grid. */
  raw(x: number, z: number): number {
    const { width: W, height: H } = this.meta;
    const gx = x / this.mpp + W / 2 - 0.5;
    const gy = z / this.mpp + H / 2 - 0.5;
    if (gx < 0 || gy < 0 || gx > W - 1 || gy > H - 1) return -25;
    const x0 = Math.floor(gx),
      y0 = Math.floor(gy);
    const x1 = Math.min(x0 + 1, W - 1),
      y1 = Math.min(y0 + 1, H - 1);
    const fx = gx - x0,
      fy = gy - y0;
    const d = this.data;
    const a = d[y0 * W + x0],
      b = d[y0 * W + x1],
      c = d[y1 * W + x0],
      e = d[y1 * W + x1];
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + e * fx) * fy) / 10;
  }

  /** Scene height (exaggerated). */
  h(x: number, z: number): number {
    return this.raw(x, z) * EXAG;
  }

  // The elevation tiles are mostly zero offshore. Estimate water colour
  // from distance to shore using a two-pass chamfer distance transform.
  depthTexture(): THREE.DataTexture {
    const { width: W, height: H } = this.meta;
    const out = new Uint8Array(W * H);
    for (let i = 0; i < out.length; i++) out[i] = this.data[i] > 20 ? 0 : 255;
    for (const step of [1, -1]) {
      for (let i = step > 0 ? W : out.length - W - 1; i >= 0 && i < out.length; i += step) {
        const prev = i - W * step;
        out[i] = Math.min(
          out[i],
          out[i - step] + 4,
          out[prev] + 4,
          (out[prev - 1] ?? 255) + 6,
          (out[prev + 1] ?? 255) + 6,
        );
      }
    }
    const t = new THREE.DataTexture(out, W, H, THREE.RedFormat, THREE.UnsignedByteType);
    t.flipY = false; // row 0 = north; the shader maps it explicitly
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }
}

/** A heightfield grid mesh over a world rectangle, with smooth analytic normals
 *  (so neighbouring chunks share normals and show no seams). */
export function gridGeometry(
  field: HeightField,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  spacing: number,
  lift = 0,
): THREE.BufferGeometry {
  const nx = Math.max(2, Math.round((x1 - x0) / spacing));
  const nz = Math.max(2, Math.round((z1 - z0) / spacing));
  const count = (nx + 1) * (nz + 1);
  const pos = new Float32Array(count * 3),
    nor = new Float32Array(count * 3),
    uv = new Float32Array(count * 2);
  const e = field.mpp;
  let k = 0;
  for (let j = 0; j <= nz; j++) {
    const z = z0 + ((z1 - z0) * j) / nz;
    for (let i = 0; i <= nx; i++, k++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      pos[k * 3] = x;
      pos[k * 3 + 1] = (field.raw(x, z) <= 0 ? -6 : field.h(x, z)) + lift;
      pos[k * 3 + 2] = z;
      const n = new THREE.Vector3(
        field.h(x - e, z) - field.h(x + e, z),
        2 * e,
        field.h(x, z - e) - field.h(x, z + e),
      ).normalize();
      nor[k * 3] = n.x;
      nor[k * 3 + 1] = n.y;
      nor[k * 3 + 2] = n.z;
      uv[k * 2] = i / nx;
      uv[k * 2 + 1] = 1 - j / nz;
    }
  }
  const idx = new Uint32Array(nx * nz * 6);
  let q = 0;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + 1,
        c = a + nx + 1,
        d = c + 1;
      idx[q++] = a;
      idx[q++] = c;
      idx[q++] = b;
      idx[q++] = b;
      idx[q++] = c;
      idx[q++] = d;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.userData.grid = { nx, nz };
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------------------
// Satellite imagery
// ---------------------------------------------------------------------------
const TILE_URL = PUBLIC_TILE_URL;

// Small shared request queue so a 500-tile load doesn't flood the browser.
const queue: (() => void)[] = [];
let active = 0;
const MAX_ACTIVE = 12;
function loadTile(z: number, x: number, y: number, url = TILE_URL(z, x, y), urgent = z >= 16): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const run = () => {
      active++;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      const done = (ok: boolean) => {
        active--;
        resolve(ok ? img : null);
        const n = queue.shift();
        if (n) n();
      };
      img.onload = () => done(true);
      img.onerror = () => done(false);
      img.src = url;
    };
    if (active < MAX_ACTIVE) run();
    else if (urgent)
      queue.unshift(run); // Load the selected site before distant tiles.
    else queue.push(run);
  });
}

/** Stitch Esri tiles covering a world rectangle into a texture aligned to a
 *  gridGeometry over the same rectangle. */
export async function imageryTexture(
  field: HeightField,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  Z: number,
  maxAniso: number,
  onTile?: () => void,
): Promise<{ texture: THREE.CanvasTexture; tiles: number }> {
  const [p0x, p0y] = field.mercPx(x0, z0, Z);
  const [p1x, p1y] = field.mercPx(x1, z1, Z);
  const fx0 = Math.floor(p0x),
    fy0 = Math.floor(p0y);
  const W = Math.ceil(p1x) - fx0,
    H = Math.ceil(p1y) - fy0;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1d4a5e";
  ctx.fillRect(0, 0, W, H);
  // A touch of punch: satellite mosaics read hazy once lit in 3D.
  if ("filter" in ctx) ctx.filter = "saturate(1.18) contrast(1.06) brightness(1.03)";

  const size = ARCGIS_KEY ? 512 : 256;
  const tx0 = Math.floor(p0x / size),
    tx1 = Math.floor(p1x / size);
  const ty0 = Math.floor(p0y / size),
    ty1 = Math.floor(p1y / size);
  let failed = false;
  const jobs: Promise<void>[] = [];
  // Public 256 px tiles at level Z covering one tile slot.
  const publicTiles = async (tx: number, ty: number) => {
    const n = size / 256;
    const parts = [];
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = tx * n + i,
          y = ty * n + j;
        parts.push(
          loadTile(Z, x, y).then((img) => {
            if (!img) failed = true;
            else ctx.drawImage(img, x * 256 - fx0, y * 256 - fy0);
          }),
        );
      }
    await Promise.all(parts);
  };
  for (let ty = ty0; ty <= ty1; ty++)
    for (let tx = tx0; tx <= tx1; tx++) {
      const keyed = ARCGIS_KEY ? loadTile(Z - 1, tx, ty, KEYED_TILE_URL(Z - 1, tx, ty), Z >= 16) : Promise.resolve(null);
      jobs.push(
        keyed
          .then((img) => {
            if (img) ctx.drawImage(img, tx * size - fx0, ty * size - fy0, size, size);
            else return publicTiles(tx, ty);
          })
          .then(() => onTile?.()),
      );
    }
  await Promise.all(jobs);
  if (failed) throw new Error("Satellite imagery unavailable");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAniso;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set((p1x - p0x) / W, (p1y - p0y) / H);
  texture.offset.set((p0x - fx0) / W, 1 - (p1y - fy0) / H);
  return { texture, tiles: jobs.length };
}

export function tileCount(field: HeightField, x0: number, z0: number, x1: number, z1: number, Z: number) {
  const [p0x, p0y] = field.mercPx(x0, z0, Z);
  const [p1x, p1y] = field.mercPx(x1, z1, Z);
  return (
    (Math.floor(p1x / 256) - Math.floor(p0x / 256) + 1) * (Math.floor(p1y / 256) - Math.floor(p0y / 256) + 1)
  );
}

// ---------------------------------------------------------------------------
// Sea: a transparent animated surface over the satellite seabed. Shallow water
// stays clear so the reefs show; it deepens to open-ocean blue offshore and
// fully covers the edge of the imagery.
// ---------------------------------------------------------------------------
export function seaMaterial(field: HeightField, depth: THREE.Texture, sunDir: THREE.Vector3) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uSun: { value: sunDir.clone().normalize() },
        uDepth: { value: depth },
        uHalf: { value: new THREE.Vector2(field.halfX, field.halfZ) },
        uDeep: { value: new THREE.Color("#11516b") },
        uShallow: { value: new THREE.Color("#2fa6ad") },
        uSky: { value: new THREE.Color("#a9c9dc") },
      },
    ]),
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTime; uniform vec3 uSun; uniform sampler2D uDepth; uniform vec2 uHalf;
      uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky;
      varying vec3 vWorld;

      vec2 wave(vec2 p, vec2 dir, float freq, float speed, float amp) {
        float ph = dot(p, dir) * freq + uTime * speed;
        return dir * cos(ph) * freq * amp;
      }
      void main() {
        vec2 p = vWorld.xz;
        float dist = length(cameraPosition - vWorld);
        float detail = 1.0 - smoothstep(400.0, 9000.0, dist);
        vec2 g = vec2(0.0);
        g += wave(p, normalize(vec2(0.8, 0.6)), 0.21, 1.3, 0.30);
        g += wave(p, normalize(vec2(-0.4, 0.9)), 0.37, 1.9, 0.16);
        g += wave(p, normalize(vec2(0.95, -0.3)), 0.73, 2.6, 0.07);
        g += wave(p, normalize(vec2(-0.7, -0.7)), 1.31, 3.4, 0.035);
        g += wave(p, normalize(vec2(0.2, 1.0)), 0.031, 0.6, 1.2) * 0.6;
        vec3 n = normalize(vec3(-g.x * detail, 1.0, -g.y * detail));

        vec3 v = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(n, v), 0.0), 5.0) * 0.85 + 0.04;
        vec3 r = reflect(-v, n);
        float spec = pow(max(dot(r, uSun), 0.0), 380.0) * 3.5 + pow(max(dot(r, uSun), 0.0), 40.0) * 0.18;

        // Depth from the baked grid (row 0 = north = -z).
        vec2 uv = vec2((p.x + uHalf.x) / (2.0 * uHalf.x), (p.y + uHalf.y) / (2.0 * uHalf.y));
        bool inside = all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)));
        float depthM = inside ? texture2D(uDepth, uv).r * 25.5 : 30.0;
        float edge = inside ? min(min(uv.x, 1.0 - uv.x) * uHalf.x * 2.0, min(uv.y, 1.0 - uv.y) * uHalf.y * 2.0) : 0.0;

        float alpha = mix(0.21, 1.0, smoothstep(0.3, 21.0, depthM));
        alpha = max(alpha, 1.0 - smoothstep(300.0, 2600.0, edge));
        vec3 water = mix(uShallow, uDeep, max(smoothstep(1.0, 24.0, depthM), 1.0 - smoothstep(300.0, 2600.0, edge)));
        vec3 col = mix(water, uSky, fres) + vec3(1.0, 0.95, 0.85) * spec;
        alpha = clamp(alpha + fres * 0.5 + spec, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}
