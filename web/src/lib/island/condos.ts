import * as T from "three";
import { box, finish, glass, mesh, white, stone, teak, pool, water, terrace } from "./architecture";
import { palmPot, grass, slate, sand, deck, room, shade, walnut } from "./estates";
import { campus, type Building } from "./buildings";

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
  const frame = style === "bronze" || style === "astra" ? bronze : style === "frames" ? slate : white;
  const rise = levels > 14 ? 4 : 3.35;
  const rounded = ["curves", "forest", "orla", "bridge"].includes(style);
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
  for (let i = 0; i < levels; i++) {
    const y = i * rise;
    const setback = style === "steps" ? Math.floor(i / 5) * 0.7 : style === "terraced" ? 2.3 * i : 0;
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
        if (style === "anava" && i === 0 && j < bays) {
          mesh(
            g,
            new T.TorusGeometry((w / bays) * 0.46, 0.23, 5, 16, Math.PI),
            white,
            cx + w / bays / 2,
            y + 0.6,
            front + sign * 0.58,
          );
        }
        if (j < bays && levels <= 12) {
          box(g, walnut, w / bays - 0.2, 0.12, 0.14, cx + w / bays / 2, y + 1.18, front + sign * 0.94);
          if (style === "forest" || (i + j) % 4 === 1)
            box(g, grass, (w / bays) * 0.8, 0.55, 0.72, cx + w / bays / 2, y + 0.55, front + sign * 0.7);
        }
      }
    }
    if (style === "riverside" || style === "crown")
      for (const side of [-1, 1]) box(g, bronze, 1.8, rise, d + 0.8, side * w * 0.49, y, 0);
  }
  const top = levels * rise;
  if (style === "ocean" || style === "bands") water(g, 0, d * 0.21, w * 0.7, d * 0.34, top);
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
  for (let i = 0; i < 3; i++)
    mesh(
      g,
      new T.CylinderGeometry(12 - i, 11 - i, 3.36, 36),
      i === 1 ? glass : white,
      0,
      1.75 + i * 3.36,
      23,
    );
  for (let j = -2; j <= 2; j++) box(g, stone, 1.7, 0.27, 19, j * 1.7, 0, 4);
}
function astra(g: T.Group, b: Building) {
  block(g, b, -33, 0, Math.PI / 2);
  block(g, b, 33, 0, -Math.PI / 2);
  block(g, b, 0, -33, 0, 43, 14);
  box(g, pool, 36, 0.14, 70, 0, 0, 7);
  for (const [x, z, r] of [
    [-15, -12, 7],
    [14, 22, 8],
    [4, 3, 10],
    [-5, 32, 5],
  ]) {
    mesh(g, new T.CylinderGeometry(r, r, 0.48, 32), grass, x, 0.15, z);
    palmPot(g, x, 0.42, z, 2);
  }
  deck(g, 3, 0.55, 2, 19, 12);
  room(g, 3, 0.55, 6, 16, 9, bronze, 4.5);
  box(g, teak, 8, 0.35, 30, 3, 0.22, -12);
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
export function development(g: T.Group, b: Building) {
  const [w, d] = campus(b);
  terrace(g, 0, 0, w, d, stone);
  box(g, grass, w - 0.5, 0.06, d - 0.5, 0, 0, 0);
  if (b.style === "anava") anava(g, b);
  else if (b.style === "astra") astra(g, b);
  else if (b.style === "opus") opus(g);
  else if (b.style === "bridge") {
    for (const s of [-1, 1]) block(g, b, s * 32, 0, 0, 40, 27, s === 1 ? 45 : 35);
    for (const y of [58, 108]) {
      box(g, white, 27, 1.3, 13, 0, y, 0);
      box(g, glass, 27, 6, 11, 0, y + 1.3, 0);
      box(g, white, 27, 1.3, 13, 0, y + 7.3, 0);
    }
  } else if (b.style === "orla") {
    for (const s of [-1, 0, 1])
      block(g, b, s * 49, s === 0 ? -12 : 3, -s * 0.22, 42, 24, 11 - Math.abs(s) * 2);
    water(g, 0, 28, 78, 11);
  } else if (b.count === 1) {
    block(g, b, 0, -4, 0);
    box(g, sand, b.width + 8, 0.24, 7, 0, 0, b.depth / 2 + 3);
  } else {
    const n = Math.ceil(b.count / 2);
    for (let i = 0; i < b.count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const z = (Math.floor(i / 2) - (n - 1) / 2) * (b.width + 6);
      block(
        g,
        b,
        side * (b.depth / 2 + 17),
        z,
        (-side * Math.PI) / 2,
        b.width,
        b.depth,
        b.count === 8 ? 4 + (i % 3) : b.floors,
      );
    }
    water(g, 0, 0, 13, d * 0.76);
    shade(g, -10, 0, d * 0.32, 5, 8);
  }
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? 1 : -1) * (w / 2 - 2.5),
      z = (Math.floor(i / 2) / 5 - 0.5) * (d - 5);
    palmPot(g, x, 0, z, 1.7);
  }
}
