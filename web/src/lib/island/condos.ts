import { angsana, eden, peylaa, layan, vela } from "./complexes";
import { astra, palms } from "./astra";
import * as T from "three";
import { box, paving, rail, finish, glass, mesh, white, stone, pool, water, terrace } from "./architecture";
import {
  parasol,
  sunbeds,
  guard,
  border,
  table,
  palmPot,
  grass,
  slate,
  sand,
  shade,
  walnut,
} from "./estates";
import { campus, type Building } from "./buildings";

const signal = finish("#b0242b");
const bronze = finish("#856447", 0.45, 0.35);
const blue = finish("#456779", 0.2, 0.55);

function block(
  parent: T.Group,
  b: Building,
  x: number,
  z: number,
  angle: number,
  w = b.width,
  d = b.depth,
  levels = b.floors,
) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, 0, z);
  g.rotation.y = angle;
  const { style } = b;
  const frame = style === "bronze" ? bronze : style === "frames" ? slate : white;
  const rise = style === "bridge" ? 180 / 41 : levels > 14 ? 4 : 3.35;
  const rounded =
    (style === "garden" && (b.count === 3 || b.count === 6)) ||
    (style === "ocean" && levels === 5) ||
    style === "frames" ||
    b.lakeside ||
    ["curves", "forest", "orla", "bridge"].includes(style);
  let slab: T.BufferGeometry | undefined;
  if (rounded) {
    const r = 3,
      a = w / 2 + 1.75,
      c = d / 2 + 2;
    const profile = new T.Shape();
    profile.moveTo(-a + r, -c);
    profile.lineTo(a - r, -c);
    profile.quadraticCurveTo(a, -c, a, -c + r);
    profile.lineTo(a, c - r);
    profile.quadraticCurveTo(a, c, a - r, c);
    profile.lineTo(-a + r, c);
    profile.quadraticCurveTo(-a, c, -a, c - r);
    profile.lineTo(-a, -c + r);
    profile.quadraticCurveTo(-a, -c, -a + r, -c);
    slab = new T.ExtrudeGeometry(profile, { depth: 0.44, bevelEnabled: false, curveSegments: 5 });
    slab.rotateX(-Math.PI / 2);
  }
  const arch =
    style === "anava" ? new T.TorusGeometry((w / Math.round(w / 5.5)) * 0.46, 0.23, 5, 16, Math.PI) : null;
  for (let i = 0; i < levels; i++) {
    const y = i * rise;
    const setback = style === "steps" ? Math.floor(i / 5) * 0.7 : 0;
    const shift = style === "curves" ? Math.sin(i * 0.9) * 1.55 : style === "frames" && i % 4 < 2 ? 1.24 : 0;
    const depth = d - setback;
    const pane = levels > 14 ? blue : glass;
    box(g, pane, w, rise - 0.09, depth, shift, y, -setback / 2);
    const thick = style === "frames" && i % 2 ? 0.12 : style === "bands" ? 0.55 : 0.32;
    if (slab) mesh(g, slab, frame, shift, y + rise - 0.36, 0);
    else box(g, frame, w + 1.9, thick, depth + 2, shift, y + rise - thick, -setback / 2);
    const bays = Math.round(w / (levels > 14 ? 4.5 : 5.5));
    for (let j = 0; j <= bays; j++) {
      const cx = shift + w * (j / bays - 0.5);
      for (const sign of [-1, 1]) {
        const front = (sign * d) / 2 - (sign === 1 ? setback : 0);
        box(g, frame, style === "anava" ? 0.54 : 0.22, rise, 1, cx, y, front + sign * 0.38);
        if (arch && i === 0 && j < bays) {
          mesh(g, arch, white, cx + w / bays / 2, y + 0.6, front + sign * 0.58);
        }
        if (j < bays) {
          const span = w / bays,
            mx = cx + span / 2;
          box(g, levels > 14 ? bronze : slate, 0.082, rise - 0.35, 0.09, mx, y, front + sign * 0.044);
          if (style === "anava" && i > 0) {
            for (const s of [-1, 1]) box(g, stone, 0.61, 2.9, 0.21, cx + s * 0.57, y, front + sign * 0.2);
          }
        }
        if (j < bays && levels <= 12) {
          box(g, rail, w / bays - 0.2, 1.07, 0.06, cx + w / bays / 2, y + 0.1, front + sign * 0.94);
          box(g, frame, w / bays, 0.16, 1.1, cx + w / bays / 2, y, front + sign * 0.5);
          box(g, walnut, w / bays - 0.2, 0.12, 0.14, cx + w / bays / 2, y + 1.18, front + sign * 0.94);
          if (style === "forest" || (i + j) % 4 === 1)
            box(g, grass, (w / bays) * 0.8, 0.55, 0.72, cx + w / bays / 2, y + 0.55, front + sign * 0.7);
        }
      }
    }
    for (const side of [-1, 1]) {
      const x = shift + side * (w / 2 + 0.055);
      for (let j = 1; j < Math.ceil(depth / 3); j++)
        box(
          g,
          levels > 14 ? bronze : frame,
          0.13,
          rise,
          0.12,
          x,
          y,
          -d / 2 + (j * depth) / Math.ceil(depth / 3),
        );
    }
    if (style === "riverside" || style === "crown")
      for (const side of [-1, 1]) box(g, bronze, 1.8, rise, d + 0.8, side * w * 0.49, y, 0);
  }
  const top = levels * rise;
  if (style === "langsuan" || style === "riverside") {
    const spacing = style === "langsuan" ? 2.2 : 4.2;
    for (let j = 0; j <= Math.floor(w / spacing); j++) {
      const x = w * (j / Math.floor(w / spacing) - 0.5);
      for (const side of [-1, 1])
        box(g, style === "langsuan" ? slate : bronze, 0.34, top + 2, 1.45, x, 0, side * (d / 2 + 0.8));
    }
  }
  if (style === "steps")
    for (let i = 0; i < 3; i++) box(g, blue, w - 4 * i, 2.5, d - 8 - 3 * i, 0, top + 2.5 * i, -3);
  if (style === "bands" && levels > 35) {
    for (let i = 0; i < 4; i++) box(g, slate, w - 5 * i, 2.1, d - 4 * i, 2 * i, top + 2.1 * i, 0);
  }
  if (style === "bands" && levels === 30) {
    for (let i = -3; i <= 3; i++) box(g, white, 0.72, top, 1.6, (i * w) / 6, 0, d / 2 + 0.8);
  }
  if (style === "bridge") for (const side of [-1, 1]) box(g, bronze, 1.3, top, 3, (side * w) / 2, 0, d / 2);

  if (
    (style === "ocean" && levels > 3) ||
    (style === "bands" && levels === 30) ||
    ["forest", "curves"].includes(style) ||
    (style === "orla" && levels === 11) ||
    b.lakeside
  ) {
    const y = top + 0.18;
    box(g, paving, w, 0.18, d, 0, top, 0);
    water(g, 0, d * 0.21, style === "orla" ? 36 : w * 0.7, d * 0.34, y);
    guard(g, 0, y, d * 0.48, w - 0.6);
    for (const s of [-1, 1]) {
      sunbeds(g, s * w * 0.16, y, -1.5, 4);
      parasol(g, s * w * 0.16, y, -2.5);
      palmPot(g, s * w * 0.42, y, -d * 0.3, 1.75);
    }
    shade(g, 0, y, -d * 0.32, 7, 3.5);
    table(g, 0, y, -d * 0.32, 4);
  }
  if (style === "frames") {
    for (let i = 1; i < levels; i += 2) {
      const y = i * rise;
      box(g, slate, w * 0.64, 0.65, 5, 0, y - 0.65, d / 2 + 2);
      water(g, 0, d / 2 + 2.6, w * 0.45, 3.3, y);
      guard(g, 0, y, d / 2 + 4.45, w * 0.64);
    }
    box(g, slate, w + 4, 3, d + 3, 0, top, 0);
    box(g, signal, w + 4.2, 0.36, d + 3.2, 0, top + 3, 0);
  }
  if (style === "crown") box(g, bronze, w * 0.72, 6, d * 0.76, 0, top, 0);
}
function anava(g: T.Group, b: Building) {
  // Building labels and rotations from the listing's site plan, facing the bay.
  box(g, pool, 118, 0.13, 62, 0, 0, -16);
  for (const [x, z, a, w, d] of [
    [-24, 52, 0, 42, 13],
    [25, 52, 0, 42, 13],
    [-56, 32, 1.72, 37, 12],
    [56, 30, 1.57, 42, 13],
    [-31, 19, 0.22, 28, 17],
    [31, 18, 0, 28, 17],
    [-57, -16, 1.65, 35, 11],
    [57, -13, 1.56, 30, 11],
    [-29, -18, 1.29, 30, 17],
    [0, -19, 1.57, 31, 17],
    [29, -18, 1.4, 30, 17],
    [-39, -51, 0.33, 33, 11],
    [0, -55, 0, 37, 12],
    [39, -51, -0.33, 33, 11],
  ]) {
    block(g, b, x, z, a, w, d);
  }
  const trees: number[][] = [];
  // Oval central pavilion, stepped roof bar and the footbridges over the lagoon.
  for (let i = 0; i < 3; i++) {
    const y = i * 3.36;
    mesh(g, new T.CylinderGeometry(12 - i, 12 - i, 3.36, 48), glass, 0, 1.75 + y, 24).scale.z = 0.67;
    mesh(g, new T.CylinderGeometry(13 - i, 13 - i, 0.48, 48), white, 0, 3.35 + y, 24).scale.z = 0.69;
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16;
      box(g, white, 0.15, 3.36, 0.15, (12 - i) * Math.cos(a), y, 24 + (12 - i) * 0.67 * Math.sin(a));
    }
  }
  shade(g, 0, 10.32, 24, 9, 5);
  table(g, 0, 10.32, 24, 6);
  for (const side of [-1, 1]) {
    palmPot(g, side * 6.5, 10.32, 24, 1.7);
    box(g, paving, 18, 0.23, 41, side * 30, 0.01, -18);
    for (const x of [10, 20, 40, 48])
      for (const z of [-35, -2, 9, 32, 41]) {
        palmPot(g, side * x, 0.2, z, 2.8);
      }
    for (const z of [8, 35, 40]) border(g, side * 29, 0.1, z, 27);
    for (const x of [7, 19, 41, 48])
      for (const z of [-37, -2, 39]) trees.push([x * side, z, 7 + 2 * Math.sin(x + z)]);
    for (const x of [6, 22, 38, 54]) trees.push([x * side, 63, 9]);
    for (let j = 0; j < 23; j++) {
      const t = j / 22;
      const y = 0.25 + Math.sin(Math.PI * t) * 1.3;
      const x = side * (9 + 11 * t);
      box(g, white, 0.54, 0.18, 2.6, x, y, -28);
      for (const s of [-1, 1]) {
        box(g, white, 0.07, 0.94, 0.07, x, y, -28 + s * 1.26);
        box(g, white, 0.54, 0.07, 0.09, x, y + 0.94, -28 + s * 1.26);
      }
    }
  }
  palms(g, trees);
  box(g, paving, 18, 0.25, 21, 0, 0, 6);
  box(g, stone, 7, 0.15, 34, 0, 0.08, 49);
  // Bang Rak coastal road, with parking and the entrance on the inland side.
  box(g, paving, 146, 0.3, 10, 0, -0.29, 72);
  box(g, slate, 146, 0.28, 11.6, 0, -0.29, 82.8);
  box(g, paving, 146, 0.25, 1.6, 0, -0.23, 89.4);
  box(g, stone, 7, 0.15, 11, 0, 0.08, 71.5);
  for (const s of [-1, 1]) {
    box(g, white, 146, 0.025, 0.16, 0, -0.005, 82.8 + s * 5.2);
    for (let i = 0; i < 19; i++) box(g, white, 0.095, 0.025, 5.5, s * (6 + i * 3.45), 0.016, 70);
  }
  for (let i = -12; i <= 12; i++) box(g, white, 2.7, 0.025, 0.16, i * 5.8, -0.005, 82.8);

  for (let i = -2; i <= 2; i++) {
    palmPot(g, i * 3, 0.26, 1, 2);
    palmPot(g, i * 3, 0.26, 13, 2);
  }
}
function opus(g: T.Group) {
  // A sculpted opening through the glazed envelope.
  const outside = new T.Shape();
  outside.moveTo(-41, 0);
  outside.lineTo(41, 0);
  outside.lineTo(41, 80);
  outside.lineTo(-41, 80);
  outside.closePath();
  const hole = new T.Path();
  hole.moveTo(-20, 54);
  hole.bezierCurveTo(-30, 25, -14, 9, 5, 12);
  hole.bezierCurveTo(33, 16, 19, 37, 27, 57);
  hole.bezierCurveTo(34, 77, -18, 75, -20, 54);
  outside.holes.push(hole);
  const geo = new T.ExtrudeGeometry(outside, {
    depth: 40,
    bevelSegments: 5,
    bevelSize: 1.6,
    bevelThickness: 2,
  });
  mesh(g, geo, blue, 0, 2, -20);
  // Clip the facade grid against the edges of the central void.
  const edge = hole.getPoints(48);
  for (let j = 0; j < 20; j++) {
    const y = j * 4 + 2;
    const cuts = edge.slice(1).flatMap((b, i) => {
      const a = edge[i];
      return a.y > y !== b.y > y ? [a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)] : [];
    });
    for (const sign of [-1, 1]) {
      const length = cuts.length ? 41 - Math.max(...cuts.map((x) => sign * x)) - 1 : 41;
      for (const face of [-1, 1])
        box(g, bronze, length, 0.17, 0.18, sign * (41 - length / 2), y, face * 22.04);
      box(g, bronze, 0.18, 0.17, 40, sign * 42.65, y, 0);
    }
  }
  for (let x = -40; x <= 40; x += 3.2) {
    for (const face of [-1, 1]) {
      for (let y = 4; y < 80; y += 4) {
        if (
          edge.some((p) => Math.abs(p.y - y) < 2.5 && Math.abs(p.x - x) < 2.5) ||
          edge.slice(1).filter((b, i) => {
            const a = edge[i];
            return a.y > y !== b.y > y && x < a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
          }).length % 2
        )
          continue;
        box(g, slate, 0.12, 4, 0.16, x, y - 2, face * 22.04);
      }
    }
  }
}
function poolDeck(g: T.Group, z: number, width: number) {
  box(g, paving, width + 4, 0.18, 12, 0, 0, z);
  water(g, 0, z + 1.5, width, 7, 0.18);
  for (const s of [-1, 1]) {
    sunbeds(g, s * width * 0.21, 0.18, z - 3.8, 5);
    parasol(g, s * width * 0.21, 0.18, z - 4.8);
    palmPot(g, s * (width / 2 + 1), 0.18, z, 2.5);
  }
}
export function development(g: T.Group, b: Building) {
  const [w, d] = campus(b);
  if (b.style === "angsana") return angsana(g);
  terrace(g, 0, 0, w, d, stone);
  box(g, b.floors > 14 ? paving : grass, w - 0.5, 0.06, d - 0.5, 0, 0, 0);
  if (b.style === "eden") return eden(g, b.units === "etro");
  if (b.style === "peylaa") return peylaa(g);
  if (b.style === "terraced") return layan(g);
  if (b.style === "vela") return vela(g);
  if (b.style === "astra") return astra(g);
  if (b.style === "anava") {
    // Scale the original plan to the parcel rather than centering it on the roadside pin.
    const site = new T.Group();
    site.scale.set(w / 146, 1, d / 134);
    g.add(site);
    anava(site, b);
    return;
  }
  if (b.style === "opus") opus(g);
  else if (b.style === "bridge") {
    for (const s of [-1, 1]) block(g, b, s * 32, 0, 0, 40, 27, s === 1 ? b.floors : 32);
    poolDeck(g, 22, 34);
    for (const y of [58, 108]) {
      box(g, white, 27, 1.3, 13, 0, y, 0);
      box(g, glass, 27, 6, 11, 0, y + 1.3, 0);
      box(g, white, 27, 1.3, 13, 0, y + 7.3, 0);
    }
  } else if (b.style === "orla") {
    for (const s of [-1, 0, 1])
      block(g, b, s * 49, s === 0 ? -12 : 3, -s * 0.22, 42, 24, 11 - Math.abs(s) * 2);
    for (const side of [-1, 1]) {
      box(g, white, 16, 1, 6, side * 24, 19, -4);
      box(g, glass, 16, 3, 5, side * 24, 20, -4);
      box(g, white, 16, 1, 6, side * 24, 23, -4);
    }
    poolDeck(g, 28, 78);
  } else if (b.count === 1) {
    block(g, b, 0, -4, 0);
    const z = b.depth / 2;
    if (b.style === "bronze" || b.style === "riverside" || (b.style === "ocean" && b.floors === 3))
      poolDeck(g, z + 4, b.width * 0.75);
    else if (b.poolLevel) {
      const elevation = (b.poolLevel - 1) * 4;
      box(g, bronze, b.width + 10, elevation, 13, 0, 0, z + 3);
      const deck = new T.Group();
      g.add(deck);
      deck.position.y = elevation;
      poolDeck(deck, z + 3, 23);
      water(deck, 15, z + 4, 4, 5, 0.18);
      guard(deck, 0, 0.18, z + 9, b.width + 9);
      box(g, glass, b.width, 4, 1, 0, 200, z - 3.6);
      box(g, bronze, b.width + 2, 0.45, 2, 0, 204, z - 3.4);
    } else {
      box(g, sand, b.width + 8, 0.24, 13, 0, 0, z + 3.5);
      box(g, glass, 10, 4, 3, 0, 0.24, z - 2);
      box(g, bronze, 14, 0.48, 8, 0, 4.25, z);
      for (const s of [-1, 1]) {
        box(g, bronze, 0.35, 4, 0.35, s * 6, 0.24, z + 3.6);
        box(g, bronze, 0.14, 4, 0.15, s * 1.5, 0.24, z - 0.45);
        border(g, s * 10, 0.24, z + 1, 5);
        palmPot(g, s * 8, 0.24, z + 3, 2.7);
      }
    }
  } else {
    const forest = b.style === "forest";
    const n = Math.ceil(b.count / (forest ? 4 : 2));
    const ayana = b.count === 8;
    const resort = b.style === "curves" || forest || ayana;
    const standard = b.style === "garden" && b.count === 6;
    for (let i = 0; i < b.count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const z = (Math.floor(i / (forest ? 4 : 2)) - (n - 1) / 2) * (b.width + 6);
      block(
        g,
        b,
        side *
          (b.depth / 2 +
            17 +
            (ayana ? Math.abs(z) * 0.065 : forest && i % 4 >= 2 ? 34 + Math.sin(i) * 2 : 0)),
        z,
        (-side * Math.PI) / 2 + (ayana || forest ? Math.sin(i + 1) * 0.095 : 0),
        b.width,
        b.depth,
        ayana ? 4 + (i % 3) : forest && i % 4 >= 2 ? b.floors + 2 : b.floors,
      );
    }
    const trees: number[][] = [];
    for (let i = 0; i < Math.floor(d / 12); i++)
      for (const s of [-1, 1]) trees.push([s * 14, -d / 2 + 6 + 12 * i, 6 + Math.sin(i) * 2]);
    palms(g, trees);
    box(g, resort ? grass : paving, 26, 0.11, d - 3, 0, 0, 0);
    if (standard) {
      water(g, 0, -32, 10, 25, 0.11);
      water(g, 0, 8, 14, 36, 0.11);
      shade(g, 0, 0.11, 38, 12, 9);
      table(g, 0, 0.11, 38, 7);
    } else if (b.lakeside) {
      water(g, 0, 0, 14, d * 0.68, 0.11);
      box(g, walnut, 16, 0.23, 2, 0, 0.11, -18);
      guard(g, 0, 0.34, -17, 16);
    } else if (resort) {
      // A winding lagoon with timber crossings and planting on the islands.
      const path = new T.Shape();
      for (const sign of [-1, 1])
        for (let j = 0; j <= 80; j++) {
          const t = sign * (j / 40 - 1);
          const x = sign * (5.9 + 1.3 * Math.cos(t * 12)) + (forest ? 2.9 : 1.5) * Math.sin(t * 9);
          if (sign === -1 && j === 0) path.moveTo(x, t * d * 0.42);
          else path.lineTo(x, t * d * 0.42);
        }
      path.closePath();
      mesh(g, new T.ShapeGeometry(path), pool, 0, 0.2, 0).rotation.x = -Math.PI / 2;
      for (const side of [-1, 1]) {
        const z = side * d * 0.19;
        box(g, walnut, 21, 0.23, 2.6, 0, 0.21, z);
        for (const s of [-1, 1]) guard(g, 0, 0.44, z + s * 1.25, 21);
        if (ayana || forest) {
          mesh(g, new T.CylinderGeometry(2.2, 2.4, 0.35, 24), grass, 0, 0.23, z * 0.55);
          palms(g, [[0, z * 0.55, 7]]);
        }
      }
    } else water(g, 0, 0, 13, d * 0.76, 0.11);
    for (const s of [-1, 1]) {
      for (let j = 0; j < Math.floor(d / 14); j++) {
        const z = 14 * j - d / 2 + 9;
        palmPot(g, s * 14, 0.1, z, 2.7);
        if ((s < 0 && Math.abs(z - d * 0.32) < 7) || (resort && Math.abs(Math.abs(z) - d * 0.19) < 4))
          continue;
        if (resort) box(g, walnut, 4.5, 0.08, 4, s * 10, 0.04, z);
        sunbeds(g, s * 9.6, 0.11, z, 3);
        parasol(g, s * 9.6, 0.11, z - 1.1);
        border(g, s * 10, 0.11, z + 4, 5);
      }
    }
    shade(g, -10, 0.11, d * 0.32, 5, 8);
    table(g, -10, 0.11, d * 0.32);
  }
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? 1 : -1) * (w / 2 - 2.5),
      z = (Math.floor(i / 2) / 5 - 0.5) * (d - 5);
    palmPot(g, x, 0, z, 1.7);
  }
}
