import * as T from "three";
import {
  ash,
  beam,
  box,
  chair,
  planter,
  finish,
  glass,
  mesh,
  pool,
  sphere,
  stone,
  terrace,
  water,
  white,
} from "./architecture";
import {
  room,
  guard,
  shade,
  table,
  lounge,
  sunbeds,
  border,
  deck,
  palmPot,
  parasol,
  walnut,
  sand,
  slate,
  grass,
  straw,
  cedar,
} from "./estates";
import { estateLayout, plot, type Feature, type Plan } from "./plans";
type Group = T.Group;
const materials = { white, sand, stone, teak: cedar, dark: slate, terracotta: finish("#c38363") };
const H = 3.6;

// Sweep the roof profile across the pavilion, including the rounded
// eaves of the north coast houses and the swept Thai gable tips.
function roof(g: Group, kind: Plan["roof"], w: number, d: number, y: number, trim: T.Material) {
  const a = w / 2 + 0.66,
    b = d / 2 + 0.74;
  if (kind === "aframe") {
    // Kedungu: the thatched eaves start at the loft, with exposed timber ribs.
    const ridge = y + 2.8,
      eaves = y - H - 0.15;
    for (const side of [-1, 1]) {
      const end = new T.Vector3(side * a, eaves, -d / 2);
      const apex = new T.Vector3(0, ridge, -d / 2);
      beam(g, straw, end, apex, 0.29, d + 2.4);
      for (let z = 1.1; z >= -d - 1; z -= 1.1)
        beam(
          g,
          walnut,
          new T.Vector3(side * a, eaves - 0.17, z),
          new T.Vector3(0, ridge - 0.17, z),
          0.24,
          0.17,
        );
    }
    const section = new T.Shape();
    section.moveTo(-a, eaves);
    section.lineTo(0, ridge);
    section.lineTo(a, eaves);
    const pane = new T.ShapeGeometry(section);
    for (const z of [0.12, -d - 0.12]) {
      mesh(g, pane, glass, 0, 0, z);
      for (let i = -2; i <= 2; i++)
        box(g, walnut, 0.11, (ridge - eaves) * (1 - Math.abs(i) / 3), 0.25, (i * a) / 3, eaves, z);
    }
    return;
  }
  if (kind === "flat") {
    box(g, trim, a * 2, 0.13, b * 2, 0, y, -d / 2);
    return;
  }
  if (kind === "slope") {
    box(g, trim, a * 2, 0.24, b * 2, 0, y + 0.47, -d / 2).rotation.x = -0.87 / d;
    return;
  }
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const rows = 12,
    cols = 32;
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * 2 - 1,
        v = (j / rows) * 2 - 1,
        dx = Math.abs(u),
        dz = Math.abs(v);
      let x = a * u,
        z = b * v,
        rise = 0;
      switch (kind) {
        case "hip":
          rise = 0.54 * Math.min(a * (1 - dx), b * (1 - dz));
          break;
        case "wave":
          z += (1 - u * u) * 1.63;
          rise = 0.12 + 0.36 * u * u;
          break;
        case "arc":
          z -= u * u * 2;
          rise = 0.2 + 0.7 * (1 - u * u);
          break;
        case "barrel":
          rise = Math.sqrt(Math.max(0, 1 - u * u)) * 2.45;
          break;
        case "thai":
          rise = 3.9 * (1 - dx) ** 1.6 + dz ** 5 * (1.25 - 0.5 * dx);
          break;
        case "gable":
          rise = Math.min(a * 0.93, 4.5) * (1 - dx);
          break;
        case "thatch":
          rise = Math.min(5, b * 0.86) * (1 - dz) + 0.63 * dx ** 4;
          break;
      }
      const k = pos.length / 3;
      pos.push(x, y + rise + 0.08, z - d / 2);
      uv.push(i / cols, j / rows);
      if (i && j) idx.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(g, geo, kind === "thatch" ? straw : kind === "thai" ? walnut : trim, 0, 0, 0);
  // Infill the open ends with triangular or arched glazing.
  const walls: number[] = [];
  for (const j of [0, rows])
    for (let i = 0; i < cols; i++) {
      const k = 3 * (j * (cols + 1) + i),
        [x1, h1, z1, x2, h2, z2] = pos.slice(k, k + 6);
      walls.push(x1, y, z1, x1, h1, z1, x2, h2, z2, x1, y, z1, x2, h2, z2, x2, y, z2);
    }
  for (const i of [0, cols])
    for (let j = 0; j < rows; j++) {
      const k = 3 * (j * (cols + 1) + i),
        l = k + 3 * (cols + 1);
      walls.push(
        pos[k],
        y,
        pos[k + 2],
        ...pos.slice(k, k + 3),
        ...pos.slice(l, l + 3),
        pos[k],
        y,
        pos[k + 2],
        ...pos.slice(l, l + 3),
        pos[l],
        y,
        pos[l + 2],
      );
    }
  const ends = new T.BufferGeometry();
  ends.setAttribute("position", new T.Float32BufferAttribute(walls, 3));
  ends.computeVertexNormals();
  mesh(g, ends, kind === "gable" || kind === "barrel" ? glass : trim, 0, 0, 0);
}

function pavilion(
  parent: Group,
  plan: Plan,
  x: number,
  front: number,
  width: number,
  depth: number,
  floors: number,
  side = 0,
) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, 0, front);
  const skin = materials[plan.finish],
    trim =
      plan.finish === "white"
        ? white
        : plan.finish === "teak"
          ? walnut
          : plan.finish === "sand"
            ? cedar
            : slate,
    // Flat roofs are rendered concrete slabs: sand and teak villas get a plaster lid, not a timber one.
    lid = plan.cap
      ? { white, sand, teak: walnut, dark: slate }[plan.cap]
      : plan.roof === "flat" && plan.finish === "sand"
        ? sand
        : plan.roof === "flat" && plan.finish === "teak"
          ? white
          : trim;
  for (let i = 0; i < floors; i++) {
    const over = i && plan.features.includes("cantilever") ? 1 : 0;
    const y = i * H;
    if (plan.roof === "aframe" && i > 0) continue;
    room(g, 0, y, over, width, depth + over, skin);
    if (plan.features.includes("frame") && i === floors - 1) {
      const length = over + 1.2;
      for (const sign of [-1, 1]) box(g, skin, 0.32, H, length, sign * (width / 2 - 0.08), y, length / 2);
      box(g, skin, width + 0.18, 0.44, length, 0, y + H - 0.4, length / 2);
      box(g, cedar, width - 0.35, 0.07, length, 0, y + H - 0.46, length / 2);
    }
    if (plan.features.includes("slats")) {
      for (const sign of [-1, 1])
        for (let k = 0; k < 7; k++)
          box(g, walnut, 0.08, H - 0.18, 0.22, sign * (width / 2 - 0.2 - k * 0.16), y, over + 0.21);
    }
    if (side) {
      const face = new T.Group();
      face.position.set((-side * width) / 2, y, -depth / 2);
      face.rotation.y = (-side * Math.PI) / 2;
      g.add(face);
      box(face, glass, depth * 0.84, 2.9, 0.08, 0, 0.18, 0.07);
      for (let n = 0; n <= 5; n++) box(face, trim, 0.075, 3, 0.1, depth * 0.84 * (n / 5 - 0.5), 0.18, 0.13);
    }
    if (i > 0) {
      const ledge = plan.features.includes("balcony") ? 1.47 : 0.83;
      box(g, skin, width + 0.55, 0.16, ledge, 0, y - 0.11, over + ledge / 2);
      guard(g, 0, y, over + ledge, width);
      palmPot(g, width * 0.36, y, over + 0.44, 0.8);
    }
    if (plan.features.includes("fins") || plan.finish === "teak") {
      for (let n = 0; n < 10; n++)
        box(g, walnut, 0.103, H - 0.16, 0.26, width * 0.46 - n * 0.19, y, over + 0.21);
    }
    if (plan.features.includes("arches")) {
      const count = Math.ceil(width / 3.1),
        r = width / count / 2 - 0.12;
      for (let n = 0; n < count; n++) {
        const mid = -width / 2 + ((n + 0.5) * width) / count;
        mesh(g, new T.TorusGeometry(r, 0.17, 5, 20, Math.PI), skin, mid, y + 3.23 - r, 0.31);
        for (const sign of [-1, 1]) box(g, skin, 0.32, 3.23 - r, 0.38, mid + sign * r, y, 0.31);
      }
    }
  }
  const top = H * floors;
  roof(g, plan.roof, width, depth, top, lid);
  if (!side && plan.features.includes("solar")) {
    shade(g, -width * 0.27, top + 0.14, -depth / 2, 5.2, 4.2);
    table(g, -width * 0.27, top + 0.14, -depth / 2);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++)
        box(g, slate, 1.1, 0.14, 1.9, i * 1.17 + 0.6, top + 0.25, -depth * 0.67 + j * 2.1).rotation.x = 0.1;
    guard(g, 0, top + 0.14, 0.5, width);
  }
  if (!side && plan.features.includes("skyPool")) {
    water(g, 0, -depth * 0.68, width * 0.8, depth * 0.35, top + 0.14);
    sunbeds(g, width * 0.21, top + 0.14, -depth * 0.23, 4);
    guard(g, 0, top + 0.14, 0.45, width);
    shade(g, -width * 0.28, top + 0.14, -depth * 0.22, 6, 3.2);
  }
  if (!side && plan.features.includes("planted"))
    box(g, grass, width - 0.3, 0.11, depth - 0.25, 0, top + 0.13, -depth / 2);
  if (!side && plan.features.includes("roofDining")) {
    if (plan.features.includes("planted")) {
      shade(g, 0, top + 0.25, -depth / 2, 6, 5);
      box(g, cedar, 6, 0.12, 5, 0, top + 0.17, -depth / 2);
    }
    table(g, 0, top + (plan.features.includes("planted") ? 0.24 : 0.14), -depth / 2);
    guard(g, 0, top + 0.14, 0.56, width);
    border(g, 0, top + 0.14, -depth + 0.28, width - 1);
  }
  if (side && plan.features.includes("roofSala") && side < 0) {
    deck(g, 0, top + 1.72, -depth / 2, width + 0.6, 5.6);
    shade(g, 0, top + 1.72, -depth / 2, width, 5);
    lounge(g, 0, top + 1.72, -depth / 2);
  }
}

function villa(g: Group, p: Plan) {
  const { left, right, back, front, width, depth } = plot(p);
  const [w, d, floors] = p.main,
    [pw, pd, px] = p.pool;
  const has = (feature: Feature) => p.features.includes(feature);
  const x = (right - left) / 2,
    z = (front - back) / 2;
  terrace(g, x, z, width, depth);
  if (has("tennis")) {
    const court = new T.Group();
    court.position.set(x, 0, -back + 10);
    g.add(court);
    box(court, grass, 29, 0.1, 17, 0, 0, 0);
    for (const side of [-1, 1]) {
      for (const end of [11.9, 6.4]) box(court, white, 0.09, 0.02, 10.97, side * end, 0.11, 0);
      for (const edge of [5.48, 4.11]) box(court, white, 23.8, 0.02, 0.09, 0, 0.11, side * edge);
    }
    box(court, white, 12.8, 0.02, 0.09, 0, 0.11, 0);
    box(court, slate, 0.07, 0.92, 12, 0, 0.1, 0);
    box(court, white, 0.09, 0.07, 12, 0, 1.02, 0);
  }
  if (has("village")) {
    for (let i = -3; i <= 3; i++) {
      pavilion(g, p, i * 6.65, -d - 2, 5, 6 + Math.abs(i) * 0.65, 1);
    }
  }
  const elevation = p.lower * H;
  for (let i = 0; i < p.lower; i++) {
    const dz = front - (has("second") ? 6.4 : 1.4) + (p.lower - 1 - i) * 1.1;
    const bays = Math.max(2, Math.round(width / 7));
    for (let j = 0; j < bays; j++) {
      const cx = -left + ((j + 0.5) * width) / bays;
      room(g, cx, i * H, dz, width / bays - 0.42, dz + back - 0.5, materials[p.finish]);
    }
    deck(g, x, i * H, (dz + 1.32 - back) / 2, width, dz + 1.32 + back);
    guard(g, x, i * H, dz + 1.26, width);
  }
  if (has("second")) water(g, x, front - 2.7, Math.min(12, width * 0.54), 3.85, 0, stone);
  const level = new T.Group();
  g.add(level);
  level.position.y = elevation;
  if (elevation) {
    const inset = has("second") ? 5 : 0;
    deck(level, x, 0, z - inset / 2, width, depth - inset);
  }
  pavilion(level, p, 0, 0, w, d, floors);
  for (const [signed, end, n, separate] of p.wings) {
    const side = Math.sign(signed),
      size = Math.abs(signed);
    pavilion(level, p, side * ((w + size) / 2 + (separate ? 2.2 : 0)), end, size, end + d * 0.84, n, side);
  }
  if (has("bridge")) {
    deck(level, 0, H, 3.4, w + 1, 1.58);
    guard(level, 0, H, 2.67, w);
    guard(level, 0, H, 4.15, w);
  }
  if (has("slide")) {
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(-w / 2, H + 0.4, 4),
      new T.Vector3(-4, 3.7, 4),
      new T.Vector3(-2, 3.1, 6),
      new T.Vector3(-4, 1.6, 9),
      new T.Vector3(-1, 0.62, 11),
    ]);
    mesh(level, new T.TubeGeometry(curve, 46, 0.56, 15, false), ash, 0, 0, 0);
  }
  if (pw) {
    const pz = 3.55 + pd / 2;
    if (has("bend")) {
      const shape = new T.Shape();
      shape.moveTo(-pw / 2, 0);
      shape.quadraticCurveTo(0, -pd * 0.63, pw / 2, 0);
      shape.lineTo(pw / 2, pd * 0.72);
      shape.quadraticCurveTo(0, pd * 1.4, -pw / 2, pd * 0.72);
      shape.closePath();
      const basin = mesh(
        level,
        new T.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }),
        pool,
        px,
        0.18,
        3.75,
      );
      basin.rotation.x = Math.PI / 2;
    } else water(level, px, pz, pw, pd, 0, has("shared") ? white : stone);
    if (has("tPool")) box(level, pool, 4, 0.15, 3.9, px, 0, 1.98);
    if (has("plunge")) for (const side of [-1, 0, 1]) water(level, side * 3.9, 1.85, 3.1, 2.44);
    if (has("return")) box(level, pool, 3.3, 0.14, 3.7, px - pw / 2 + 1.65, 0, 1.9);
    if (has("spa")) water(level, px + pw / 2 - 1.52, pz, 2.47, 2.4, 0.22);
    if (has("cascade")) {
      box(level, slate, 0.55, 1.57, 3, px + pw / 2 + 0.23, 0, pz);
      box(level, pool, 0.15, 1.33, 1.96, px + pw / 2 - 0.17, 0.13, pz);
    }
    if (has("pond")) water(level, px, pz + pd / 2 + 1.9, pw * 0.87, 1.65, 0, stone);
    if (pw > pd && !has("plunge") && !has("tPool")) {
      const n = Math.max(2, Math.min(6, Math.floor(pw / 2.42)));
      sunbeds(level, px + (has("return") ? 1.2 : 0), 0, 1.99, n);
      if (has("parasols")) for (const side of [-1, 1]) parasol(level, px + side * 2.52, 0, 1.82);
    } else if (pw <= pd)
      for (let j = 0; j < Math.floor(pd / 2.8); j++) chair(level, px + pw / 2 + 1.12, 5.09 + j * 2.62);
  }
  if (has("lawn")) box(level, grass, width - 0.44, 0.079, 3.2, x, 0, front - 1.78);
  if (has("privacy")) {
    for (const sign of [-1, 1]) {
      const wallX = sign < 0 ? -left : right;
      box(level, materials[p.finish], 0.18, 2.33, depth, wallX, 0, z);
      for (let i = 0; i < 4; i++)
        palmPot(level, wallX - sign * 0.76, 0, front - 1.4 - i * 1.66, 1.55 + 0.24 * (i % 2));
    }
    border(level, x, 0, front - 0.44, width - 0.3);
  }
  if (has("court")) shade(level, 0, 0, 1.53, w * 0.83, 2.79);
  if (has("rocks")) {
    for (let i = 0; i < 7; i++) {
      const rock = mesh(level, sphere, stone, i % 2 ? -left + 0.32 : right - 0.21, 0.23, front - i * 1.48);
      rock.scale.set(1.24, 1.12 + Math.sin(i) * 0.87, 1.74);
      rock.rotation.z = i;
    }
  }
  if (has("helipad")) {
    mesh(level, new T.CylinderGeometry(4.3, 4.3, 0.22, 36), ash, -left + 4.5, 0.17, front - 4.5);
    for (const s of [-1, 1]) box(level, white, 0.33, 0.06, 4, -left + 4.5 + s, 0.3, front - 4.5);
    box(level, white, 2, 0.06, 0.33, -left + 4.5, 0.3, front - 4.5);
  }
  for (const side of [-1, 1]) {
    const cx = side < 0 ? -left + 2.75 : right - 2.75,
      cz = front - 3.3;
    if (side < 0 ? has("pergolaLeft") : has("pergolaRight")) {
      shade(level, cx, 0, cz, 4.75, 4.9);
      table(level, cx, 0, cz, 2.8);
    }
    if (side < 0 ? has("loungeLeft") : has("loungeRight")) lounge(level, cx, 0, cz, true);
    if (side < 0 ? has("salaLeft") : has("salaRight")) {
      for (const a of [-2, 2])
        for (const b of [-2, 2]) box(level, walnut, 0.16, 2.84, 0.16, cx + a, 0, cz + b);
      const sala = new T.Group();
      level.add(sala);
      sala.position.set(cx, 0, cz + 2.2);
      roof(sala, p.roof === "gable" ? "gable" : "hip", 4.5, 4.4, 2.79, walnut);
      lounge(level, cx, 0, cz);
    }
    palmPot(level, side * (w * 0.5 - 0.61), 0, 0.85);
  }
  border(level, x, 0, -back + 0.38, width - 1);
  if (!p.lower) planter(level, -left + 0.5, z, depth - 1, true);
}

export function buildPlan(root: Group, p: Plan) {
  const { columns, rows, stride, depth, left, right, back, front } = plot(p);
  if (p.features.includes("compound")) {
    terrace(root, 0, 0, 49, 44);
    box(root, grass, 48.8, 0.06, 43.8, 0, 0, 0);
    box(root, sand, 8, 0.12, 41, 0, 0, 0);
    water(root, 0, 12, 5, 12, 0.13);
    for (let i = 0; i < 8; i++) for (const side of [-1, 1]) palmPot(root, side * 5, 0, -18 + i * 5, 2.4);
    for (let i = 0; i < 7; i++) {
      const side = i < 4 ? -1 : 1,
        unit = new T.Group();
      unit.position.set(9 * side, 0, (i < 4 ? i - 1.5 : i - 5.5) * 10);
      unit.rotation.y = (-side * Math.PI) / 2;
      root.add(unit);
      pavilion(unit, p, 0, 0, ...p.main);
      guard(unit, 0, H, 0.84, p.main[0]);
      box(unit, cedar, 4, 0.15, 3, 0, 0, 1.5);
      table(unit, 0, 0.15, 1.65, 2.2);
    }
    return;
  }
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const unit = new T.Group();
      root.add(unit);
      unit.position.set(
        (left - right) / 2 + (i - (columns - 1) / 2) * stride,
        0,
        (back - front) / 2 + (j - (rows - 1) / 2) * (depth + 2),
      );
      villa(unit, p);
    }
}

export function buildEstate(g: Group, rows: Plan[][]) {
  const { width, depth, units } = estateLayout(rows);
  box(g, grass, width + 1, 0.18, depth + 1, 0, -0.27, 0);
  for (const { plan, x, z } of units) {
    const home = new T.Group();
    home.position.set(x, 0, z);
    g.add(home);
    buildPlan(home, plan);
  }
}
