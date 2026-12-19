// /island/ experiment — illustrative 3D homes generated from listing details.
//
// There are no architectural models for the listings yet, so each pin gets a
// believable stand-in sized from its facts (bedrooms, type, plot) and varied by
// a seed from its id. Local frame: metres, +z faces the view (the sea), y = 0 is
// the finished ground level. A listing with a real scan (model.glb in its asset
// folder) replaces this — see engine.ts.
import * as THREE from "three";

export interface HomeSpec {
  id: string;
  type: string;
  beds: number;
  plot?: string | null;
}

function seeded(id: string) {
  let h = 1779033703;
  for (let i = 0; i < id.length; i++)
    ((h = Math.imul(h ^ id.charCodeAt(i), 3432918353)), (h = (h << 13) | (h >>> 19)));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** "1,600 m²" · "2 rai" · "3 rai 1 ngan 20 sq.wah" → m² */
export function plotM2(plot?: string | null): number | null {
  if (!plot) return null;
  const s = plot.toLowerCase().replace(/,/g, "");
  const m2 = s.match(/([\d.]+)\s*m²/);
  if (m2) return parseFloat(m2[1]);
  const rai = s.match(/([\d.]+)\s*rai/),
    ngan = s.match(/([\d.]+)\s*ngan/),
    wah = s.match(/([\d.]+)\s*(sq\.?\s*)?wah/);
  if (rai || ngan || wah)
    return (rai ? +rai[1] * 1600 : 0) + (ngan ? +ngan[1] * 400 : 0) + (wah ? +wah[1] * 4 : 0);
  return null;
}

const M = {
  render: new THREE.MeshStandardMaterial({ color: "#f3f0ea", roughness: 0.82 }),
  renderWarm: new THREE.MeshStandardMaterial({ color: "#e9e1d3", roughness: 0.85 }),
  stone: new THREE.MeshStandardMaterial({ color: "#a99b86", roughness: 0.95 }),
  deck: new THREE.MeshStandardMaterial({ color: "#9b6a44", roughness: 0.7 }),
  timber: new THREE.MeshStandardMaterial({ color: "#6e4a30", roughness: 0.65 }),
  glass: new THREE.MeshStandardMaterial({
    color: "#5d7f8c",
    roughness: 0.06,
    metalness: 0.75,
    envMapIntensity: 1.6,
  }),
  interior: new THREE.MeshStandardMaterial({
    color: "#f1dcb8",
    emissive: "#ffcf8a",
    emissiveIntensity: 0.18,
    roughness: 0.9,
  }),
  pool: new THREE.MeshStandardMaterial({
    color: "#36c2cf",
    roughness: 0.08,
    metalness: 0.1,
    emissive: "#0a5d68",
    emissiveIntensity: 0.35,
  }),
  coping: new THREE.MeshStandardMaterial({ color: "#e6dfd1", roughness: 0.8 }),
  lawn: new THREE.MeshStandardMaterial({ color: "#5f8a3c", roughness: 1 }),
  roofDark: new THREE.MeshStandardMaterial({ color: "#3d3a36", roughness: 0.8 }),
  cushion: new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 1 }),
  trunk: new THREE.MeshStandardMaterial({ color: "#8a7660", roughness: 1 }),
  frond: new THREE.MeshStandardMaterial({ color: "#4e7a2e", roughness: 0.9, side: THREE.DoubleSide }),
  plot: new THREE.MeshBasicMaterial({
    color: "#F7F2A0",
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  }),
  plotEdge: new THREE.MeshBasicMaterial({ color: "#F7F2A0" }),
};

const HIP = new THREE.BufferGeometry();
const a = [-0.5, 0, -0.5],
  b = [0.5, 0, -0.5],
  c = [0.5, 0, 0.5],
  d = [-0.5, 0, 0.5];
const l = [-0.24, 1, 0],
  r = [0.24, 1, 0];
HIP.setAttribute(
  "position",
  new THREE.Float32BufferAttribute([a, r, l, a, b, r, b, c, r, c, l, r, c, d, l, d, a, l].flat(), 3),
);
HIP.computeVertexNormals();
const BOX = new THREE.BoxGeometry(1, 1, 1);
function box(
  g: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
) {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y + h / 2, z); // y = bottom face
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}

// A drooping palm frond, shared by every palm.
const FROND = (() => {
  const g = new THREE.PlaneGeometry(1.1, 4.6, 1, 8);
  g.translate(0, 2.3, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 4.6;
    p.setX(i, p.getX(i) * (1 - t * 0.85));
    p.setZ(i, -1.9 * t * t);
  }
  g.rotateX(-Math.PI / 2 + 0.5);
  g.computeVertexNormals();
  return g;
})();
const TRUNK = new THREE.CylinderGeometry(0.17, 0.27, 1, 7);

function palm(g: THREE.Group, x: number, z: number, rnd: () => number) {
  const h = 5 + rnd() * 6,
    lean = (rnd() - 0.5) * 0.25,
    dir = rnd() * Math.PI * 2;
  const p = new THREE.Group();
  const t = new THREE.Mesh(TRUNK, M.trunk);
  t.scale.set(1, h, 1);
  t.position.y = h / 2;
  t.castShadow = true;
  p.add(t);
  const crown = new THREE.Group();
  crown.position.y = h;
  const n = 17 + Math.floor(rnd() * 5);
  for (let i = 0; i < n; i++) {
    const f = new THREE.Mesh(FROND, M.frond);
    f.rotation.order = "YXZ";
    f.rotation.y = (i / n) * Math.PI * 2 + rnd() * 0.3;
    f.rotation.x = (rnd() - 0.5) * 1.1;
    f.castShadow = true;
    crown.add(f);
  }
  p.add(crown);
  p.rotation.set(Math.cos(dir) * lean, 0, Math.sin(dir) * lean);
  p.position.set(x, 0, z);
  g.add(p);
}

function lounger(g: THREE.Group, x: number, z: number) {
  box(g, M.timber, 0.75, 0.3, 1.9, x, 0.13, z);
  box(g, M.cushion, 0.72, 0.1, 1.75, x, 0.43, z);
  const back = box(g, M.cushion, 0.7, 0.08, 0.7, x, 0.62, z - 0.6);
  back.rotation.x = -0.6;
}

function villa(spec: HomeSpec, rnd: () => number): THREE.Group {
  const g = new THREE.Group();
  const beds = Math.max(1, Math.min(spec.beds || 3, 12));
  const W = Math.min(34, 11 + beds * 2.8),
    D = 11;
  const twoStorey = beds >= 4 || rnd() > 0.55;
  const darkRoof = rnd() > 0.7;

  // Garden and cutaway foundation.
  box(g, M.stone, W + 17.9, 0.9, D + 23.9, 0, -1.2, 1.5);
  box(g, M.lawn, W + 18, 0.3, D + 24, 0, -0.3, 1.5);

  // Ground floor: solid service spine at the back, glass living box in front.
  box(g, M.renderWarm, W, 3.3, 3.2, 0, 0, -D / 2 + 1.6);
  box(g, M.interior, W - 2.4, 3.0, D - 4, 0, 0, 0.2);
  box(g, M.glass, W - 2, 3.0, D - 3.4, 0, 0, 0.3);
  // Glass reads as glass only when you can see the frame.
  for (let i = 0; i <= Math.round(W / 3.5); i++) {
    const x = -W / 2 + 1 + (i * (W - 2)) / Math.round(W / 3.5);
    box(g, M.timber, 0.12, 3.0, 0.12, x, 0, D / 2 - 1.45);
  }
  box(g, darkRoof ? M.roofDark : M.render, W + 2.6, 0.42, D + 2.4, 0, 3.3, 0.4);

  // Upper floor: a white box shifted off-axis, fronted by glass + timber louvres.
  if (twoStorey) {
    const uw = W * (0.55 + rnd() * 0.15),
      ox = (rnd() - 0.5) * (W - uw) * 0.8;
    box(g, M.render, uw, 3.1, D - 2.5, ox, 3.72, -0.9);
    box(g, M.glass, uw * 0.6, 2.7, 0.2, ox - uw * 0.18, 3.85, (D - 2.5) / 2 - 0.85);
    for (let i = 0; i < 9; i++)
      box(g, M.timber, 0.1, 2.9, 0.25, ox + uw * 0.2 + (i - 4) * 0.42, 3.8, (D - 2.5) / 2 - 0.75);
    box(g, darkRoof ? M.roofDark : M.render, uw + 1.8, 0.36, D - 0.6, ox, 6.82, -0.6);
  }

  // Extra bedroom pavilions for the bigger homes, stepping back along the site.
  const pav = Math.max(0, Math.min(4, beds - 4));
  for (let k = 0; k < pav; k++) {
    const side = k % 2 ? 1 : -1,
      row = Math.floor(k / 2);
    const px = side * (W / 2 + 4.2),
      pz = -2.5 - row * 8;
    box(g, M.render, 6.5, 3.1, 6.5, px, 0, pz);
    box(g, M.glass, 5.4, 2.7, 0.15, px, 0.1, pz + 3.28);
    box(g, darkRoof ? M.roofDark : M.render, 7.8, 0.36, 7.8, px, 3.1, pz);
  }

  // Pitched pavilion roof for single-storey tropical designs.
  if (!twoStorey && darkRoof) {
    const roof = new THREE.Mesh(HIP, M.roofDark);
    roof.scale.set(W + 3.5, 3, D + 3.2);
    roof.position.set(0, 3.7, 0.4);
    roof.castShadow = true;
    g.add(roof);
  }
  for (const side of [-1, 1]) {
    box(g, M.render, 0.45, 3.3, D, side * (W / 2 - 0.2), 0, 0);
    box(g, M.timber, 0.22, 3.3, 0.22, side * (W / 2 - 0.2), 0, 6);
  }
  box(g, M.coping, W + 3, 0.1, 3, 0, 0, 5);
  // Terrace, infinity pool, loungers, sala.
  const deckD = 9,
    deckZ = D / 2 + 0.8;
  box(g, M.deck, W + 6, 0.12, deckD, 0, 0, deckZ + deckD / 2);
  const L = Math.min(W + 2, 8 + beds * 2.2),
    poolW = 3.6 + rnd() * 1.4;
  const poolZ = deckZ + deckD - poolW / 2 - 0.4,
    poolX = (rnd() - 0.5) * 3;
  box(g, M.coping, L + 0.8, 0.22, poolW + 0.8, poolX, 0, poolZ);
  box(g, M.pool, L, 0.24, poolW, poolX, 0.0, poolZ);
  box(g, M.stone, L + 0.8, 1.2, 0.35, poolX, -1.2, poolZ + poolW / 2 + 0.4); // infinity edge wall
  const nL = Math.min(6, 2 + Math.floor(beds / 2));
  for (let i = 0; i < nL; i++)
    lounger(g, poolX - L / 2 + 1.2 + (i * (L - 2.4)) / Math.max(1, nL - 1), poolZ - poolW / 2 - 1.6);
  const sx = (W / 2 + 1.5) * (rnd() > 0.5 ? 1 : -1),
    sz = deckZ + 3;
  for (const [dx, dz] of [
    [-1.6, -1.6],
    [1.6, -1.6],
    [-1.6, 1.6],
    [1.6, 1.6],
  ])
    box(g, M.timber, 0.16, 2.6, 0.16, sx + dx, 0.12, sz + dz);
  box(g, M.roofDark, 4.2, 0.3, 4.2, sx, 2.7, sz);
  box(g, M.cushion, 2.4, 0.4, 2.4, sx, 0.12, sz);

  // Slatted decking with narrow shadow joints.
  for (let i = 0; i < 30; i++) box(g, M.timber, W + 6, 0.006, 0.011, 0, 0.12, deckZ + i * 0.3);
  const nP = 5 + Math.floor(rnd() * 5);
  for (let i = 0; i < nP; i++) {
    const side = i % 2 ? 1 : -1;
    palm(g, side * (W / 2 + 7.8 + rnd()), -13 + (i * 30) / nP, rnd);
  }
  return g;
}

function condo(spec: HomeSpec, rnd: () => number): THREE.Group {
  const g = new THREE.Group();
  const floors = 4 + Math.floor(rnd() * 4),
    W = 34 + rnd() * 16,
    D = 15,
    fh = 3.3;
  box(g, M.lawn, W + 30, 0.3, D + 34, 0, -0.3, 3);

  for (let f = 0; f < floors; f++) {
    const y = f * fh;
    box(g, M.interior, W - 1.5, fh - 0.4, D - 2, 0, y + 0.1, 0);
    box(g, M.glass, W - 1, fh - 0.4, D - 1.6, 0, y + 0.1, 0);
    box(g, M.render, W + 2, 0.32, D + 2.6, 0, y + fh - 0.32, 0.7); // slab + balcony
    box(g, M.coping, W + 2, 0.9, 0.08, 0, y + fh, D / 2 + 2); // balustrade
    for (let i = 0; i <= 6; i++) box(g, M.render, 0.35, fh, 0.6, -W / 2 + (i * W) / 6, y, D / 2 - 0.3);
  }
  const top = floors * fh;
  box(g, M.deck, W, 0.15, D, 0, top + 0.2, 0);
  box(g, M.coping, W * 0.6 + 0.8, 0.5, 5.2, -W * 0.15, top + 0.2, 1.5);
  box(g, M.pool, W * 0.6, 0.52, 4.4, -W * 0.15, top + 0.22, 1.5);
  box(g, M.render, 8, 3, 6, W / 2 - 6, top + 0.2, -3);
  box(g, M.deck, W + 10, 0.12, 10, 0, 0, D / 2 + 6);
  box(g, M.coping, 18.8, 0.22, 6.8, 0, 0, D / 2 + 7);
  box(g, M.pool, 18, 0.24, 6, 0, 0, D / 2 + 7);
  for (let i = 0; i < 10; i++) palm(g, (rnd() - 0.5) * (W + 24), D / 2 + 13 + rnd() * 6, rnd);
  return g;
}

function land(spec: HomeSpec, rnd: () => number): THREE.Group {
  const g = new THREE.Group();
  const area = plotM2(spec.plot) ?? 1600;
  const s = Math.max(24, Math.min(320, Math.sqrt(area)));
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(s, s), M.plot);
  g.userData.pad = pad.geometry;
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.6;
  pad.renderOrder = 3;
  g.add(pad);
  const posts = Math.max(4, Math.round(s / 8));
  for (let i = 0; i < posts; i++)
    for (const side of [0, 1, 2, 3]) {
      const t = -s / 2 + (i * s) / posts;
      const [x, z] =
        side === 0 ? [t, -s / 2] : side === 1 ? [s / 2, t] : side === 2 ? [-t, s / 2] : [-s / 2, -t];
      box(g, M.plotEdge, 0.3, 1.6, 0.3, x, 0, z);
    }
  for (let i = 0; i < 6; i++) palm(g, (rnd() - 0.5) * s * 0.8, (rnd() - 0.5) * s * 0.8, rnd);

  return g;
}

export function buildHome(spec: HomeSpec): THREE.Group {
  const rnd = seeded(spec.id);
  const t = (spec.type || "").toLowerCase();
  const g = t.includes("land")
    ? land(spec, rnd)
    : /condo|apartment|penthouse|residence/.test(t)
      ? condo(spec, rnd)
      : villa(spec, rnd);
  g.name = spec.id;
  return g;
}
