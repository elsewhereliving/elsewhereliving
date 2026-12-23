import { naiaSite } from "./naia";
import { taiModern, taiEarthy, taiHill } from "./banTai";
import { casaMira } from "./casaMira";
import { chawengPair, porNew, porLease, porOffice, porGarden, whiteHouse, cinemaHouse } from "./northHills";
import { azul } from "./azul";
import { beryl } from "./beryl";
import { ivory } from "./ivory";
import { sunrise } from "./sunrise";
import { project } from "./projects";
import { neighbourhood } from "./neighbourhood";
import { ariya } from "./ariya";
import { signature } from "./signature";
import { peninsula } from "./peninsula";
import { fiveIslands, samrong } from "./pairs";
import { noma } from "./noma";
import { wayoo } from "./wayoo";
import { palms } from "./astra";
import { fahsai } from "./fahsai";
import { kelingking } from "./kelingking";
import { glasshouse } from "./glasshouse";
import { headland } from "./headland";
import { bangRak } from "./bangRak";
import { courtyard, circles, arched, twinwing } from "./lombok";
import { kerem, beachfront, seaview } from "./kerem";
import { mansion } from "./mansion";
import { boomerang } from "./boomerang";
import { ecohome } from "./ecohome";
import { cactusVilla } from "./cactus";
import { estates } from "./stays";
import { plans, plot } from "./plans";
import { buildings } from "./buildings";
import { buildPlan, buildEstate } from "./residences";
import { development } from "./condos";
import * as T from "three";
import { designFor } from "./catalog";

// Architectural studies from the listing galleries. Units are metres.
// Front elevations face +Z, and terrace level is y=0.
import {
  white,
  ash,
  stone,
  teak,
  oak,
  coal,
  tile,
  linen,
  leaf,
  hedge,
  glass,
  pool,
  deep,
  rail,
  cube,
  sphere,
  mesh,
  box,
  beam,
  windows,
  terrace,
  water,
  chair,
  planter,
} from "./architecture";
import { wraparound, california, floatingPool as cantilever } from "./hilltop";
import { ridge } from "./estates";
import { thatch, rooftop, fitness, spa } from "./rivaVillas";
const V = T.Vector3;
// Bang Por gallery: unequal gables, recessed balcony, glazed double-height
// living room, timber retaining wall and a stepped infinity pool.
function sunset(g: T.Group) {
  terrace(g, 0, 0, 13.8, 20, teak);
  for (let i = 0; i < 62; i++) box(g, teak, 0.16, 4.75, 0.055, -6.8 + i * 0.22, -5, 10.03);
  for (const [x, w, peak, setback] of [
    [-2.4, 6, 9.9, 0],
    [3, 4.8, 8.8, -0.68],
  ]) {
    const z = setback - 0.35;
    box(g, white, w, 6.65, 8.4, x, 0, z - 4.5);
    for (const side of [-1, 1]) {
      const edge = x + (side * w) / 2;
      box(g, white, 0.24, 6.75, 9.1, edge, 0, z - 4.1);
      beam(g, white, new V(edge, 6.65, z - 4.1), new V(x, peak, z - 4.1), 0.26, 9.1);
      if (side === 1)
        for (let j = 0; j < 18; j++) {
          const t = j / 18;
          box(g, white, w * (1 - t), (peak - 6.65) / 18 + 0.01, 0.18, x, 6.65 + t * (peak - 6.65), z - 8.58);
        }
    }
    windows(g, x, 0.03, z - 0.24, w - 0.22, 3.18, 4);
    box(g, white, w, 0.26, 0.94, x, 3.21, z - 0.02);
    const front = z - 0.18;
    if (x > 0) {
      box(g, white, w, 3.2, 0.21, x, 3.45, z - 0.28);
      windows(g, x, 3.45, z - 0.135, w - 0.4, 3.05, 3);
      box(g, rail, w, 1, 0.07, x, 3.43, z + 0.42);
      box(g, coal, w, 0.04, 0.08, x, 4.42, z + 0.42);
    } else windows(g, x, 3.45, front, w - 0.2, 3.21, 3);
    const face = new T.Shape();
    face.moveTo(-w / 2, 0);
    face.lineTo(0, peak - 6.65);
    face.lineTo(w / 2, 0);
    mesh(g, new T.ShapeGeometry(face), glass, x, 6.65, z - 0.17);
    box(g, coal, 0.06, peak - 6.65, 0.08, x, 6.65, z - 0.11);
    for (let i = 0; i < 3; i++)
      box(g, glass, 0.09, 1.2, 0.82, x + Math.sign(x) * (w / 2 + 0.13), 4.36, z - 2 - i * 2.3);
  }
  water(g, -1.4, 7.48, 8.8, 4.75);
  box(g, white, 9.25, 0.36, 1.42, -1.4, -0.41, 10.55);
  box(g, teak, 9.1, 3, 1.21, -1.4, -3.41, 10.54);
  box(g, pool, 9, 0.07, 1.32, -1.4, -0.12, 10.55);
  chair(g, -4.4, 2.68);
  chair(g, -3.25, 2.68);
  for (const x of [3.45, 6.25]) for (const z of [5.35, 9.48]) box(g, coal, 0.11, 2.55, 0.11, x, 0, z);
  for (let i = 0; i < 28; i++) box(g, coal, 3.12, 0.12, 0.114, 4.85, 2.55, 5.2 + i * 0.16);
  box(g, linen, 1, 0.56, 3.75, 5.62, 0, 7.4);
  box(g, teak, 0.8, 0.38, 1.5, 4.32, 0, 7.4);
  planter(g, 6.49, 1.7, 6, true);
  planter(g, -6.45, 2.4, 9);
}
// Plai Laem gallery: staggered frames, balcony glazing, covered dining,
// raised apron and narrow jade pool with a dark tiled rim.
function boutique(g: T.Group) {
  terrace(g, 0, 0, 13.8, 22, ash);
  box(g, white, 11.7, 6.8, 9.7, 0, 0, -5.75);
  for (const [x, w, z, h] of [
    [-2.6, 6.5, 1.05, 6.9],
    [3.25, 5.2, 0.48, 7.38],
  ]) {
    box(g, white, w, h - 6.52, 11.6, x, 6.52, z - 5.8);
    box(g, white, w, 0.28, 11.5, x, 3.12, z - 5.75);
    for (const side of [-1, 1]) box(g, white, 0.19, h, 1.97, x + side * (w / 2 - 0.09), 0, z - 0.98);
    for (const y of [0.04, 3.42]) windows(g, x, y, -0.84, w - 0.52, 3.03, 4, stone);
    box(g, rail, w - 0.32, 1, 0.06, x, 3.4, z - 0.08);
    box(g, ash, w, 0.038, 0.075, x, 4.4, z - 0.08);
    for (let i = 0; i < 7; i++) box(g, oak, 0.035, 3, 0.04, x - w * 0.39 + i * 0.065, 3.44, -0.76);
    box(g, white, 0.14, 6.75, 10, x + Math.sign(x) * (w / 2 - 0.065), 0, -5.53);
  }
  box(g, white, 6.48, 0.6, 3.4, -2.6, 0, 1.01);
  for (let i = 0; i < 4; i++) box(g, ash, 6.48, 0.15 * (4 - i), 0.36, -2.6, 0, 2.88 + i * 0.36);
  box(g, teak, 2.4, 0.11, 0.88, -2.65, 1.28, 1.44);
  for (const x of [-3.5, -1.8]) box(g, teak, 0.12, 0.7, 0.74, x, 0.6, 1.44);
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) {
      box(g, stone, 0.47, 0.44, 0.44, -3.4 + i * 0.74, 0.6, 1.44 + side * 0.7);
      box(g, linen, 0.47, 0.48, 0.08, -3.4 + i * 0.74, 1, 1.44 + side * 0.9);
    }
  box(g, deep, 4.9, 0.66, 8.6, 3.35, 0, 5.75);
  water(g, 3.35, 5.75, 4.36, 8, 0.58, deep);
  for (let i = 0; i < 6; i++) box(g, ash, 0.56, 0.12, 1.54, 0.55, 0, 1.4 + i * 1.71);
  for (const side of [-1, 1]) {
    box(g, white, 0.22, 1.72, 22, side * 6.84, 0, 0);
    planter(g, side * 6.31, 4.85, 11);
  }
  for (let i = 0; i < 2; i++) box(g, ash, 1.06, 0.08, 6, -4.77 + i * 1.88, 0, 7.6);
}
// Coral Cove: build each shell as a swept pointed arch. The lip pulls
// forward at the apex, following the curved timber ribs in the photographs.
function shell(g: T.Group, x: number, y: number, z: number, w: number, h: number, d: number) {
  const pos: number[] = [],
    idx: number[] = [];
  const point = (t: number, v: number) => {
    const rise = 1 - 0.4 * Math.abs(t) - 0.6 * t * t;
    return new V(x + t * w * 0.5, y + rise * h, z - v * d + rise * 1.75 * (1 - v));
  };
  for (let j = 0; j <= 12; j++)
    for (let i = 0; i <= 32; i++) {
      const t = i / 16 - 1,
        k = j * 33 + i;
      pos.push(...point(t, j / 12).toArray());
      if (i && j) idx.push(k - 34, k - 1, k, k - 34, k, k - 33);
      if (i && j === 0) beam(g, teak, point(t - 1 / 16, 0), point(t, 0), 0.21, 0.25);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(g, geo, tile, 0, 0, 0);
  const face = new T.Shape();
  face.moveTo(-w / 2, 0);
  for (let i = 0; i <= 32; i++) {
    const p = point(i / 16 - 1, 0);
    face.lineTo(p.x - x, p.y - y);
  }
  const panel = new T.ShapeGeometry(face);
  mesh(g, panel, glass, x, y, z - 0.24);
  mesh(g, panel, white, x, y, z - d + 0.04);
  box(g, white, w * 0.61, 0.23, d - 0.26, x, y + h * 0.419, z - d / 2);
  box(g, white, w * 0.62, 0.23, 0.34, x, y + h * 0.419, z - 0.15);
  windows(g, x, y, z - 0.13, w * 0.75, h * 0.414, 4);
  for (const t of [-0.25, 0, 0.25]) {
    const p = point(t, 0);
    box(g, coal, 0.062, p.y - y - h * 0.42, 0.1, p.x, y + h * 0.42, z - 0.17);
  }
  for (const side of [-1, 1])
    beam(
      g,
      white,
      new V(x + side * w * 0.32, y + h * 0.44, z - 0.08),
      new V(x, y + h * 0.91, z - 0.08),
      0.27,
      0.25,
    );
}
function coral(g: T.Group) {
  terrace(g, -3.5, 1.9, 15, 17, white);
  terrace(g, 7.1, -3.1, 8.9, 14, stone);
  shell(g, -3.82, 0, 0.68, 12.7, 8.7, 8.65);
  box(g, white, 9, 1.72, 11, 7.2, 0, -4.04);
  shell(g, 7.2, 1.72, -2.3, 9.1, 6.8, 7.2);
  water(g, -4.3, 6.95, 11.55, 6.37);
  box(g, teak, 3.62, 0.09, 6.65, 3.52, 0, 7.12);
  for (let i = 0; i < 8; i++) box(g, ash, 3.5, (8 - i) * 0.215, 0.48, 3.56, 0, 0.12 + i * 0.48);
  for (let i = 0; i < 2; i++) chair(g, 2.74 + i * 1.45, 7.47, 0.1);
  const parasol = mesh(g, new T.ConeGeometry(2.05, 0.78, 10), pool, 4, 2.88, 5.2);
  parasol.rotation.y = 0.32;
  box(g, teak, 0.07, 2.8, 0.07, 4, 0, 5.2);
  box(g, white, 2, 4.98, 6.8, 4.35, -5, 7.03);
  planter(g, 5.08, 7.14, 6);
  planter(g, -10.65, -0.41, 6);
}
const builders = {
  taiModern,
  taiEarthy,
  taiHill,
  casaMira,
  miraSingle:casaMira,
  chawengPair,
  porNew,
  porLease,
  porOffice,
  porGarden,
  whiteHouse,
  cinemaHouse,
  beryl,
  ivory,
  wraparound,
  california,
  azul,
  sunrise,
  ariya,
  signature,
  peninsula,
  fiveIslands,
  samrong,
  noma,
  wayoo,
  fahsai,
  kelingking,
  headland,
  glasshouse,
  bangRak,
  courtyard,
  circles,
  arched,
  twinwing,
  kerem,
  beachfront,
  seaview,
  mansion,
  boomerang,
  ecohome,
  cactusVilla,
  sunset,
  boutique,
  coral,
  cantilever,
  ridge,
  beach: naiaSite,
  garden: naiaSite,
  thatch,
  rooftop,
  fitness,
  spa,
};
export function buildHome(id: string) {
  const design = designFor(id);
  if (!design) return;
  const group = new T.Group();
  group.name = id;
  const shared = project(design.build);
  if (shared) neighbourhood(group, shared.layout);
  else if (design.build === "estate") buildEstate(group, estates[id]);
  else if (design.build === "plan") buildPlan(group, plans[id]);
  else if (design.build === "development") development(group, buildings[id]);
  else builders[design.build](group);
  if (id === "taling-ngam-tong-krut-beachfront-villa") {
    const grove = new T.Group();
    grove.position.y = -0.75;
    group.add(grove);
    palms(grove, [
      [-13, 12, 7],
      [-11, 15, 6],
      [13, 12, 8],
      [-12, -17, 9],
      [12, -17, 7],
    ]);
    for (let j = 0; j < 7; j++) box(group, stone, 3, 0.19, 0.36, -6, -0.17 - j * 0.15, 17.05 + j * 0.35);
    for (let j = 0; j < 3; j++) chair(group, -6 - j * 1.5, 11.7);
    for (const x of [-9.7, -5.2]) for (const z of [8.2, 13.4]) box(group, teak, 0.16, 3, 0.16, x, 0, z);
    for (let j = 0; j < 19; j++) box(group, teak, 0.14, 0.18, 5.5, -9.9 + j * 0.27, 3, 10.8);
  }
  if (id === "thong-krut-four-villa-beachfront-estate") {
    const { width, depth, stride, totalWidth } = plot(plans[id]);
    const grove = new T.Group();
    grove.position.y = -0.68;
    group.add(grove);
    function gardenStrip(center: number, breadth: number) {
      box(group, leaf, breadth, 0.45, depth, center, -0.53, 0);
      const trees = [];
      for (let row = 0; row < 5; row++) {
        const side = row % 2 ? -1 : 1;
        trees.push([center + side * breadth * 0.21, -11 + row * 5.6, 5 + ((row * 5) % 4)]);
      }
      palms(grove, trees);
      for (let j = 0; j < 32; j++) {
        const z = j * 0.83 - 13;
        const radius = 1 + 0.28 * Math.sin(j * 4);
        mesh(
          group,
          sphere,
          j % 3 ? leaf : hedge,
          center + Math.cos(j * 2) * breadth * 0.18,
          0.47,
          z,
        ).scale.set(radius, radius * (1.3 + 0.46 * Math.cos(j)), 1.06);
      }
    }
    gardenStrip(-totalWidth / 2 - 5, 10);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * stride;
      if (i < 3) gardenStrip(x + stride / 2, stride - width);
      palms(grove, [
        [x + 6, 13, 6 + (i % 2)],
        [x - 6.6, 8, 8],
        [x + 6, -13, 8],
      ]);
      for (let j = 0; j < 5; j++)
        box(group, ash, 2, 0.16, 0.42, x + 3.8, -0.16 - j * 0.11, depth / 2 + 0.18 + j * 0.4);
      planter(group, x + 6.7, 4, 13, true);
      for (let j = 0; j < 6; j++) box(group, ash, 0.88, 0.11, 0.37, x + 3.8, 0, 11.26 + j * 0.47);
      for (let j = 0; j < 5; j++)
        palms(grove, [[x - 7 + j * 3.4, -16 - (j % 2) * 2, 7 + Math.cos(j * 3 + i) * 2]]);
    }
  }
  // Bake repeated facade and garden parts in local coordinates before site placement.
  group.updateMatrixWorld(true);
  for (const geometry of [cube, sphere]) {
    const batches = new Map<T.Material, T.Mesh[]>();
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh) || obj.geometry !== geometry || obj.material.transparent) return;
      if (!batches.has(obj.material)) batches.set(obj.material, []);
      batches.get(obj.material)!.push(obj);
    });
    for (const [material, items] of batches) {
      if (items.length < 3) continue;
      const batch = new T.InstancedMesh(geometry, material, items.length);
      items.forEach((item, i) => {
        // The shared plans mirror paired wings. Unit boxes and spheres are
        // symmetric, so remove the reflection before GPU instancing.
        if (item.matrixWorld.determinant() < 0) item.matrixWorld.scale(new T.Vector3(-1, 1, 1));
        batch.setMatrixAt(i, item.matrixWorld);
        item.removeFromParent();
      });
      batch.castShadow = items[0].castShadow;
      batch.receiveShadow = items[0].receiveShadow;
      group.add(batch);
    }
  }
  group.rotation.y = design.heading;
  return group;
}
export function disposeHome(group: T.Group) {
  group.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) obj.dispose();
    if (obj instanceof T.Mesh && obj.geometry !== cube && obj.geometry !== sphere) obj.geometry.dispose();
  });
}
