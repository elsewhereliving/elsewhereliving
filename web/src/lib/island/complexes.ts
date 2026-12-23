// Dimensions in metres estimated from developer plans and oblique renders.
// +X east and +Z south before the development's heading is applied.
import * as T from "three";
import {
  box,
  mesh,
  finish,
  glass,
  white,
  stone,
  paving,
  water,
  rail,
  hedge,
  leaf,
  pink,
  sphere,
  chair,
} from "./architecture";
import { palms } from "./astra";
import { grass, walnut, cedar, sand, slate, table, border, sunbeds, parasol, shade } from "./estates";

const clay = finish("#987250"),
  pewter = finish("#64584b"),
  reflection = finish("#507483", 0.2, 0.46),
  sky = finish("#21669a"),
  cream = finish("#ddc9aa"),
  lagoon = finish("#067777", 0.23);
function group(g: T.Group, x: number, y: number, z: number, angle = 0) {
  const a = new T.Group();
  a.position.set(x, y, z);
  a.rotation.y = angle;
  g.add(a);
  return a;
}
function tree(g: T.Group, x: number, y: number, z: number, h: number, flower = false) {
  box(g, walnut, 0.085 * h, h * 0.72, 0.085 * h, x, y, z);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + x;
    mesh(
      g,
      sphere,
      flower && i % 3 === 0 ? pink : i % 2 ? leaf : hedge,
      x + h * 0.21 * Math.sin(a),
      y + h * (0.72 + 0.12 * Math.cos(i * 3)),
      z + h * 0.21 * Math.cos(a),
    ).scale.set(h * 0.26, h * 0.29, h * 0.27);
  }
}
function court(g: T.Group, x: number, y: number, z: number, angle: number, padel = false) {
  const a = group(g, x, y, z, angle),
    w = padel ? 10 : 10.97,
    l = padel ? 20 : 23.77;
  box(a, sky, l + 5, 0.14, w + 4, 0, 0, 0);
  for (const s of [-1, 1]) {
    box(a, white, l, 0.035, 0.09, 0, 0.14, (s * w) / 2);
    if (!padel) box(a, white, l, 0.035, 0.09, 0, 0.14, s * 4.11);
    box(a, white, 0.09, 0.035, w, (s * l) / 2, 0.14, 0);
    box(a, white, 0.09, 0.035, padel ? w : 8.22, s * 6.4, 0.14, 0);
    for (let i = -5; i <= 5; i++)
      box(a, slate, 0.065, 3, 0.065, (i * (l + 5)) / 10, 0.14, s * (w / 2 + 1.94));
    for (const h of [1.5, 3]) box(a, slate, l + 5, 0.05, 0.05, 0, h, s * (w / 2 + 1.94));
    box(a, rail, 0.07, 3, w + 4, s * (l / 2 + 2.5), 0.14, 0);
  }
  box(a, white, 12.8, 0.035, 0.09, 0, 0.14, 0);
  box(a, slate, 0.06, 1, w + 0.7, 0, 0.14, 0);
  box(a, white, 0.08, 0.06, w + 0.7, 0, 1.14, 0);
}
// Continuous balcony ledges with recessed glazing, corner windows and vertical screens.
function wing(g: T.Group, w: number, d: number, n: number, rise: number, style: "eden" | "peylaa" | "layan") {
  const eden = style === "eden",
    pey = style === "peylaa",
    trim = eden ? cream : pey ? pewter : white;
  const bays = Math.round(w / (pey ? 5.25 : eden ? 6 : 4.1)),
    pitch = w / bays;
  for (let j = 0; j < n; j++) {
    const y = j * rise;
    box(g, glass, w - 1.2, rise - 0.15, d - 3, 0, y, 0);
    box(g, trim, w + 0.25, 0.32, d + 0.32, 0, y + rise - 0.32, 0);
    for (const s of [-1, 1]) {
      const z = (s * d) / 2;
      box(g, rail, w, 1.1, 0.06, 0, y, z);
      box(g, pey ? clay : trim, w, 0.065, 0.08, 0, y + 1.08, z);
      for (let i = 0; i < bays; i++) {
        const x = (i + 0.5) * pitch - w / 2;
        box(g, (i + j) % 3 ? glass : reflection, pitch - 0.1, rise - 0.42, 0.09, x, y + 0.05, z - s * 1.48);
        box(g, walnut, 0.092, rise - 0.34, 0.13, x, y, z - s * 1.42);
        box(g, trim, eden ? 0.28 : 0.19, rise, 1.65, x - pitch / 2, y, z - s * 0.69);
        if ((eden || pey) && (i + j) % 3 === 1) {
          for (let k = 0; k < 5; k++)
            box(
              g,
              eden ? cedar : clay,
              0.15,
              rise - 0.3,
              0.14,
              x - pitch / 2 + 0.22 + k * 0.21,
              y,
              z + s * 0.11,
            );
        }
        if (eden && (i + 2 * j) % 4 !== 1) {
          box(g, hedge, pitch * 0.73, 0.52, 0.64, x, y + 0.08, z);
          for (let k = 0; k < 5; k++)
            mesh(
              g,
              sphere,
              k % 2 ? leaf : hedge,
              x + (k - 2) * pitch * 0.15,
              y + 0.16,
              z + s * 0.32,
            ).scale.set(0.51, 0.28 + 0.55 * Math.abs(Math.cos(i + k + j)), 0.41);
        } else if (pey && (i + j) % 4 === 2) {
          box(g, clay, pitch - 0.22, 0.26, 1.08, x, y, z);
          box(g, pewter, pitch - 0.22, 0.85, 0.09, x, y + 0.21, z + s * 0.5);
        }
      }
      for (let i = 0; i <= 4; i++) box(g, trim, 0.64, rise, 0.23, s * (w / 2 - 0.26), y, (i / 4 - 0.5) * d);
    }
  }
  box(g, eden ? stone : pey ? pewter : white, w + 0.84, 0.21, d + 0.72, 0, n * rise, 0);
}
// ETRO units on offer, both in beachfront Building B (Lotus, the +Z sea-line block):
// B202 on level 2 and penthouse B301 on level 3 with the rooftop pool above it.
// Each unit runs the block's full length from beach to garden, beside its neighbour.
// B202 is outlined in butter, B301 in coral, so the two read as separate homes.
function unit(g: T.Group, color: string, w: number, h: number, d: number, x: number, y: number, z: number) {
  const shape = new T.BoxGeometry(w, h, d),
    volume = new T.Mesh(shape, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.32, depthWrite: false })),
    edges = new T.LineSegments(new T.EdgesGeometry(shape), new T.LineBasicMaterial({ color }));
  for (const part of [volume, edges]) {
    part.position.set(x, y + h / 2, z);
    g.add(part);
  }
}
// Eden master plan A–G, oriented from Bang Tao Beach toward the canal.
export function eden(g: T.Group, etro = false) {
  if (etro) {
    unit(g, "#f2cf5b", 31.6, 3.5, 8.9, -68, 3.95, 23.4);
    unit(g, "#ef7d5e", 31.6, 3.5, 8.9, -68, 7.75, 23.4);
    unit(g, "#ef7d5e", 21, 1.6, 8.9, -73, 11.45, 23.4);
  }
  const trees: number[][] = [];
  for (const side of [-1, 1]) {
    const z = side * 19;
    const front = group(g, -68, 0, z);
    wing(front, 31, 17, 3, 3.8, "eden");
    for (const s of [-1, 1]) {
      water(front, -5, s * 5.5, 15, 4, 11.65);
      tree(front, 5, 11.6, s * 5, 3);
    }
    box(front, white, 6, 2.4, 12, 10, 11.6, 0);
    for (const x of [-14, 43]) {
      // Paired penthouse terraces and inset stair cores.
      const a = group(g, x, 0, z);
      wing(a, 51, 19, 4, 3.8, "eden");
      for (const s of [-1, 1]) {
        box(a, white, 4, 2.7, 13, s * 2.15, 15.4, 0);
        for (const t of [-1, 1]) {
          water(a, 14 * s, t * 6.45, 12, 3.6, 15.46);
          sunbeds(a, s * 14, 15.46, t * 3.2, 3);
          tree(a, s * 22, 15.4, t * 5.7, 3.75);
          border(a, s * 14, 15.4, t * 9, 16);
        }
        shade(a, s * 15, 15.45, 0, 7, 3.8);
        table(a, s * 15, 15.45, 0);
      }
    }
    for (let i = 0; i < 26; i++) {
      const x = -82 + 6.5 * i;
      trees.push([x, side * 30, 8 + Math.cos(i * 5) * 3]);
      tree(g, x, 0.08, side * 32, 4 + Math.sin(i) * 1.5);
      if (x > -52 && i % 2 === 0) trees.push([x, side * 7.2, 9 + 2 * Math.cos(i)]);
      if (x > -41) tree(g, x, 0.1, side * 8.2, 2.3);
    }
    for (const x of [-85, -78, -55, -44, 15, 71]) trees.push([x, side * 11, 11]);
    for (const x of [-27, 26, 58]) box(g, lagoon, 19, 0.14, 3.7, x, 0.01, side * 4);
    box(g, paving, 163, 0.1, 1.9, 0, 0.06, side * 1.05);
  }
  for (const x of [-94, 94]) for (let z = -30; z <= 30; z += 5) tree(g, x, 0.1, z, 4 + Math.cos(z));
  const end = group(g, 84, 0, 0, Math.PI / 2);
  wing(end, 58, 18, 4, 3.8, "eden");
  for (const s of [-1, 1]) {
    water(end, 0, s * 6, 39, 3.5, 15.45);
    border(end, 0, 15.42, s * 3.5, 46);
    tree(end, 23 * s, 15.42, 0, 4);
  }
  for (const x of [-43, 15, 71]) box(g, paving, 2.6, 0.1, 60, x, 0.07, 0);
  // Porte-cochère, elevated infinity edge, shaded bar behind the sun deck.
  box(g, stone, 33, 0.15, 21, -78, 0, 0);
  box(g, glass, 13, 5.5, 17, -68, 0, 0);
  for (const s of [-1, 1]) {
    box(g, walnut, 11, 5.7, 2.4, -78, 0, s * 7.2);
    for (let i = 0; i < 10; i++) box(g, cedar, 0.13, 5.55, 0.13, -83.6, 0, s * (6.1 + 0.23 * i));
    border(g, -90, 0.15, s * 8, 9);
    tree(g, -88, 0.13, s * 12, 7);
  }
  box(g, paving, 32, 0.64, 20, -74, 5.53, 0);
  water(g, -85, 0, 9.6, 18.9, 6.18);
  box(g, rail, 0.14, 1.03, 19, -89.9, 6.17, 0);
  const deck = group(g, -77, 6.2, 0, -Math.PI / 2);
  sunbeds(deck, 0, 0, 0, 10);
  box(g, walnut, 11, 0.48, 16, -65, 10.14, 0);
  for (const s of [-1, 1]) box(g, cedar, 11, 4, 1, -65, 6.18, s * 7.5);
  box(g, clay, 1.25, 1.2, 10, -65, 6.2, 0);
  for (let i = -4; i <= 4; i++) box(g, cream, 0.53, 0.81, 0.53, -66.6, 6.18, i);
  box(g, slate, 7, 0.12, 68, -94, 0, 0);
  for (let i = -8; i <= 8; i++) box(g, white, 0.12, 0.03, 1.9, -94, 0.12, i * 4);
  palms(g, trees);
}
// PEYLAA developer brochure p.14. Building A has a dogleg, B and C follow
// the oblique northern boundary. Three separate 25 m pools occupy the wedge.
export function peylaa(g: T.Group) {
  const point = (u: number, v: number) => [(u - 750) * 0.195, (v - 430) * 0.195];
  const segment = (u: number, v: number, u2: number, v2: number, d: number) => {
    const [x, z] = point((u + u2) / 2, (v + v2) / 2);
    const a = group(g, x, 0, z, -Math.atan2(v2 - v, u2 - u));
    wing(a, Math.hypot(v2 - v, u2 - u) * 0.195, d, 7, 3.45, "peylaa");
    return a;
  };
  segment(435, 607, 781, 607, 9);
  segment(756, 649, 1077, 649, 9.5);
  box(g, pewter, 6, 24, 10, 3, 0, 38);
  const c = segment(504, 245, 752, 336, 16);
  segment(491, 275, 426, 456, 8);
  const b = segment(849, 407, 1133, 510, 16);
  segment(817, 399, 794, 482, 15);
  court(c, 0, 24.38, 0, 0);
  shade(b, 4, 24.38, 1, 14, 6);
  table(b, 4, 24.38, 1, 8);
  for (let i = 0; i < 5; i++) tree(b, -19 + i * 8, 24.36, -5, 3);
  const trees: number[][] = [];
  for (const [i, [u, v, r]] of [
    [583, 537, 0],
    [630, 413, -0.35],
    [937, 513, -0.35],
  ].entries()) {
    const [x, z] = point(u, v),
      a = group(g, x, 0, z, r);
    box(a, paving, 31, 0.15, 13, 0, 0, 0);
    water(a, 0, 0, 25, 8, 0.16);
    if (i === 2)
      for (const j of [-6, 7]) mesh(a, new T.CylinderGeometry(3.75, 3.75, 0.18, 36), lagoon, j, 0.2, 3.54);
    if (i === 1) {
      box(a, cedar, 14, 0.43, 3, 0, 0.16, -2.6);
      sunbeds(a, 0, 0.6, -2.6, 8);
    } else sunbeds(a, 0, 0.16, -5.35, 7);
    if (!i) water(a, -17, 0, 3.2, 8, 0.15);
  }
  for (const [x, z, w, d] of [
    [-34, 6, 45, 1.6],
    [-11, 14, 42, 1.6],
    [20, 25, 36, 1.6],
    [43, 33, 39, 1.6],
    [-60, 20, 2, 32],
  ]) {
    box(g, paving, w, 0.12, d, x, 0, z);
  }
  for (let i = 0; i < 24; i++) {
    const x = -53 + i * 4.8;
    if (x < -14) continue;
    const z = 13 + x * 0.36;
    tree(g, x, 0.13, z, 3 + Math.sin(i * 5) * 1.4, i % 4 === 0);
    if (i % 3 === 1) trees.push([x, z + 2, 8]);
  }
  for (const [x, z] of [
    [-44, 13],
    [-7, 0],
    [11, 20],
    [31, 29],
    [52, 30],
    [-39, -17],
    [-52, -4],
  ])
    trees.push([x, z, 11]);
  for (let i = 0; i < 20; i++) {
    const x = -69 + i * 7;
    tree(g, x, 0.1, -50 + Math.sin(i) * 1.6, 4 + Math.sin(i) * 1.5);
    if (x > 0) tree(g, x, 0.1, -42, 5 + Math.sin(i));
    if (x < 0) tree(g, x, 0.1, 48, 4 + Math.cos(i));
  }
  box(g, paving, 18, 0.15, 17, -63, 0, 23);
  box(g, glass, 12, 4.2, 9, -63, 0, 23);
  box(g, pewter, 17, 0.53, 13, -63, 4.2, 23);
  palms(g, trees);
}

// The Terrace by AYANA. Aerial 26 shows the lower courtyard, a long
// stepped spine, then an angled group with paired green roofs upslope.
export function layan(g: T.Group) {
  const trees: number[][] = [];
  const lower = group(g, 19, 0, 43);
  wing(lower, 80, 17, 6, 3.3, "layan");
  for (const s of [-1, 1]) {
    const arm = group(g, 19 + s * 32, 0, 17, Math.PI / 2);
    wing(arm, 34, 16, 6, 3.3, "layan");
    box(arm, grass, 32, 0.15, 14, 0, 20, 0);
    border(arm, 0, 20.15, 6, 31);
    for (let j = 0; j < 4; j++) tree(arm, j * 7 - 11, 20.15, 3, 3.6);
  }
  box(g, grass, 46, 0.24, 33, 19, 0, 17);

  // L-shaped pool above the front block and its short return.
  water(g, 20, 48, 69, 5.4, 20.1);
  water(g, -13, 32, 7, 26.3, 20.1);
  water(g, 13, 38, 23, 5, 20.1);
  for (const x of [-5, 4, 13, 22, 31, 40, 49]) {
    sunbeds(g, x, 20.1, 43, 3);
    parasol(g, x, 20.1, 41.7);
  }
  for (const x of [-6, 36]) {
    box(g, glass, 11, 3.7, 6, x, 20.1, 37);
    box(g, sand, 14, 0.43, 8, x, 23.8, 37);
  }
  court(g, 51, 20.17, 14, Math.PI / 2, true);
  // Every pair of floors steps back to form the next pool terrace.
  for (let j = 0; j < 3; j++) {
    const z = -10 - j * 11,
      y = 15.6 + j * 7.2;
    const storeys = 4 + j * 2;
    const bank = group(g, 14, 1.2, z);
    wing(bank, 98, 11, storeys, 3.6, "layan");
    box(g, stone, 98, 1.25, 11, 14, 0, z);
    water(g, 14, z + 3, 96, 4.4, y + 0.26);
    for (let i = 0; i < 24; i++) {
      const x = -32 + 4 * i;
      if (j !== 2) {
        box(g, walnut, 0.14, 1.95, 3.9, x - 1.65, y + 0.28, z + 0.02);
        box(g, cedar, 3.14, 0.16, 2.6, x, y + 0.25, z + 0.1);
        chair(g, x, z - 0.1, y + 0.41);
      } else {
        chair(g, x, z - 1.7, y + 0.26);
        if (i % 4 === 1) parasol(g, x, y + 0.26, z - 2.3);
      }
    }
    if (j < 2) border(g, -28, y + 0.3, z - 3, 11);
  }
  box(g, white, 96, 27, 5, 14, 0, -39);
  box(g, grass, 95, 0.2, 5, 14, 27, -39);
  for (const x of [-25, 52]) {
    box(g, glass, 13, 3.3, 4, x, 30.24, -35);
    box(g, sand, 15, 0.36, 6, x, 33.54, -35);
  }
  // Planted approach between the stepped suites and the courtyard.
  box(g, paving, 4, 0.15, 54, -29, 0, 26);
  box(g, paving, 28, 0.15, 3, -42, 0, 51);
  for (let i = 0; i < 8; i++) {
    const z = 6 + i * 6;
    trees.push([-24, z, 10 + Math.sin(i) * 2]);
    for (let j = 0; j < 6; j++) {
      const x = -36 - j * 8;
      if (z < 25 && x < -45) continue;
      tree(g, x + Math.cos(i + j) * 2, 0.1, z + Math.sin(j) * 2, 5 + Math.sin(i * 3 + j) * 2);
    }
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) tree(g, j * 7, 0.25, 4 + i * 6, 5 + Math.cos(i + j) * 2);
  const hill = group(g, -51, 0, -29, -0.67);
  for (let j = 0; j < 4; j++) {
    const y = 15 + j * 4,
      z = 22.5 - 15 * j;
    box(hill, stone, 43, y - 6, 15, 0, 0, z);
    for (const side of [-1, 1]) {
      const pair = group(hill, side * 10.3, y - 6, z);
      wing(pair, 18.9, 13, 2, 3, "layan");
      for (let i = -1; i <= 1; i++) box(pair, grass, 5.52, 0.1, 11.7, i * 6, 6.24, 0);
    }
  }
  for (let i = 0; i < 19; i++) {
    trees.push([-73 + i * 8, -59, 9 + 3 * Math.sin(i)]);
    tree(g, -72 + i * 8, 0, 58, 5 + Math.sin(i));
  }
  for (let i = 0; i < 12; i++) trees.push([68, i * 8 - 40, 9]);
  palms(g, trees);
}

function rounded(w: number, d: number, h: number, r: number) {
  const a = w / 2,
    b = d / 2,
    p = new T.Shape();
  p.moveTo(-a + r, -b);
  p.lineTo(a - r, -b);
  p.quadraticCurveTo(a, -b, a, -b + r);
  p.lineTo(a, b - r);
  p.quadraticCurveTo(a, b, a - r, b);
  p.lineTo(-a + r, b);
  p.quadraticCurveTo(-a, b, -a, b - r);
  p.lineTo(-a, -b + r);
  p.quadraticCurveTo(-a, -b, -a + r, -b);
  return new T.ExtrudeGeometry(p, { depth: h, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2);
}
// OMNIYAT's VELA elevation: offset shoulder on stilts and a taller rounded crown.
export function vela(g: T.Group) {
  const column = new T.CylinderGeometry(0.6, 0.6, 1, 16);
  const post = (x: number, z: number, y: number, h: number) => {
    mesh(g, column, white, x, y + h / 2, z).scale.y = h;
  };
  mesh(g, rounded(60, 39, 5, 6), stone, 0, 0, 0);
  mesh(g, rounded(59, 38, 0.35, 5), paving, 0, 5, 0);
  water(g, 0, 16, 51, 4.5, 5.4);
  sunbeds(g, 1, 5.36, 12, 18);
  box(g, glass, 33, 14, 18, 3, 5.35, -3);
  for (const x of [-25, -18, -11, 0, 20]) for (const z of [-8, 8]) post(x, z, 5.3, 19.7);
  const slab = rounded(35, 27, 0.68, 2.6),
    corner = rounded(26, 18, 4.6, 2.4);
  for (let i = 0; i < 26; i++) {
    const y = 20 + i * 5;
    mesh(g, slab, white, 9, y, 0);
    mesh(g, corner, glass, 9, y + 0.45, -2);
    for (const s of [-1, 1]) {
      box(g, rail, 30, 1.22, 0.07, 9, y + 0.68, s * 13.38);
      box(g, rail, 0.07, 1.22, 22, 9 + s * 17.4, y + 0.68, 0);
      for (let k = 0; k < 9; k++) box(g, pewter, 0.085, 4.4, 0.09, -2 + k * 2.75, y + 0.62, s * 9 - 2);
      for (let k = 0; k < 6; k++) box(g, pewter, 0.09, 4.4, 0.085, 9 + s * 13, y + 0.62, -9 + k * 2.8);
      post(9 + s * 13.5, 7.5, y + 0.55, 4.5);
    }
    if (i % 2 === 0) {
      water(g, 12, 11.25, 25, 3.42, y + 0.69);
      water(g, 24.5, 1.1, 3.4, 16.7, y + 0.69);
      sunbeds(g, 9, y + 0.71, 8.35, 3);
    } else {
      box(g, white, 14, 0.65, 3.5, 2, y + 0.6, 13.9);
      border(g, 2, y + 1.25, 15.35, 13);
    }
  }
  const shoulder = rounded(20, 24, 0.72, 2.2);
  for (let i = 0; i < 14; i++) {
    const y = 25 + i * 5;
    mesh(g, shoulder, white, -18, y, -2);
    box(g, glass, 15, 4.6, 17, -16, y + 0.5, -3);
    box(g, rail, 18, 1.2, 0.09, -18, y + 0.7, 9.8);
    box(g, rail, 0.09, 1.2, 21, -27.86, y + 0.7, -2);
    if (i % 2 === 0) water(g, -25, 0, 3, 15, y + 0.74);
    for (const z of [-10, 7]) post(-26, z, y + 0.6, 4.5);
  }
  mesh(g, rounded(23, 27, 0.92, 2), white, -19, 95, -2);
  mesh(g, rounded(37, 29, 0.9, 3), white, 9, 150, 0);
  for (let i = 0; i < 13; i++) box(g, white, 0.31, 0.38, 4, -6 + i, 150, 15.8);
}

// Angsana Oceanview building plan, pp. 1–2. Local +Z faces west over the lagoon.
// Each row gives the unit widths in plan order, scaled to the block's frontage.
export function angsana(g: T.Group) {
  // The satellite mosaic still shows older structures between the wings.
  // Trace just the lagoon inlet inside the three façades from the site plan.
  const inlet = new T.Shape();
  inlet.moveTo(-68, -32);
  inlet.lineTo(-43, 15);
  inlet.lineTo(40, 15);
  inlet.lineTo(82, -30);
  inlet.quadraticCurveTo(19, -64, -68, -32);
  const basin = new T.ShapeGeometry(inlet).rotateX(-Math.PI / 2);
  const surface = finish("#263d3a", 0.38, 0.08);
  mesh(g, basin, surface, 0, 0.04, 0);
  for (let side of [-1, 1]) {
    for (let j = 0; j < 8; j++) tree(g, side * (35 + j * 0.9), 0, -16 + j * 1.5, 3 + Math.sin(j));
  }
  const trees: number[][] = [];
  for (let i = 0; i < 22; i++) {
    const x = i * 8.5 - 89;
    tree(g, x, 0.1, -45, 6 + 2 * Math.sin(i));
    trees.push([x, -42, 10 + 2 * Math.cos(i)]);
    if (Math.abs(x) > 42) for (let j = 0; j < 4; j++) tree(g, x, 0.1, -37 + j * 5, 5 + Math.cos(j + i));
  }
  box(g, paving, 155, 0.14, 6, 0, 0.05, -36);
  // Small reed beds at the waterline.
  for (const [x, z] of [
    [-28, 20],
    [21, 31],
    [14, 32],
    [-35, 25],
  ])
    for (let i = 0; i < 24; i++)
      mesh(g, sphere, i % 3 ? hedge : leaf, x + 5 * Math.sin(3 * i), 0.18, z + 1.45 * Math.cos(i)).scale.set(
        0.5,
        0.35 + (i % 6) * 0.19,
        0.4,
      );
  function block(x: number, z: number, angle: number, w: number, layout: number[][]) {
    const a = group(g, x, 0, z, angle);
    box(a, stone, w, 1.15, 19, 0, 0, 0);
    box(a, white, w, 21.7, 2.6, 0, 1, -8.6);
    for (const s of [-1, 1]) {
      box(a, cream, 4, 23, 4, s * w * 0.29, 0, -10);
      box(a, walnut, 0.6, 22, 4.1, s * w * 0.29, 0, -10);
    }
    for (let floor = 0; floor < 6; floor++) {
      const y = 1 + 3.55 * floor;
      const row = layout[floor];
      const total = row.reduce((a, b) => a + b);
      let edge = -w / 2;
      box(a, white, w, 0.32, 16, 0, y - 0.2, -1.6);
      for (const weight of row) {
        const width = (w * weight) / total;
        const unit = group(a, edge + width / 2, y, 0);
        edge += width;
        const penthouse = floor === 5;
        box(unit, glass, width, 3.36, 12, 0, 0, -1.8);
        for (let j = -4; j <= 4; j++)
          box(unit, walnut, j % 4 === 0 ? 0.29 : 0.095, 3.4, 0.22, (j * width) / 8, 0, 4.27);
        box(unit, white, 0.48, 3.55, 14, -width / 2 + 0.24, 0, -0.85);
        box(unit, white, 0.48, 3.55, 14, width / 2 - 0.24, 0, -0.85);
        box(unit, paving, width - 0.2, 0.22, 3.2, 0, 0, 5.83);
        const poolWidth = width - 1.05;
        if (!penthouse) {
          box(unit, white, width - 0.28, 0.9, 3.4, 0, -0.79, 8.38);
          water(unit, 0, 8.4, poolWidth, 2.75, 0.17);
          for (const s of [-1, 1]) box(unit, rail, 0.13, 1.2, 4.1, s * (width / 2 - 0.28), 0.15, 7.99);
          for (let j = 0; j < 8; j++) box(unit, walnut, width - 0.7, 0.095, 0.1, 0, 2.93, 6.3 + j * 0.16);
          table(unit, -width * 0.28, 0.23, 5.6, 2);
        } else {
          box(unit, rail, width - 0.45, 1.15, 0.1, 0, 0.2, 7.28);
          box(unit, white, width, 0.38, 16.7, 0, 3.3, -1.12);
          box(unit, white, width, 0.82, 3.9, 0, 2.89, 8.25);
          water(unit, 0, 8.25, poolWidth, 3.25, 3.78);
          box(unit, glass, width - 0.65, 3.05, 7, 0, 3.68, -5.25);
          box(unit, white, width, 0.32, 8, 0, 6.72, -5.15);
          for (const s of [-1, 1]) {
            box(unit, white, 0.29, 2.2, 15, s * (width / 2 - 0.15), 3.68, -1.3);
            box(unit, rail, 0.16, 1.15, 4, s * (width / 2 - 0.15), 3.79, 8);
          }
          for (let j = 0; j < 12; j++) box(unit, walnut, width - 0.6, 0.13, 0.11, 0, 6.6, -1.2 + j * 0.28);
          chair(unit, 2.4, 4.7, 3.7);
          chair(unit, 3.5, 4.7, 3.7);
          table(unit, -2.6, 3.7, 1.8, 4);
        }
      }
    }
  }
  const four = [1, 1, 1, 1],
    five = [1, 1, 1.32, 1, 1],
    three = [1, 1, 1];
  block(-59, 8, Math.PI / 3, 51, [four, four, four, four, four, four]);
  block(0, -20, 0, 68, [[1, 1.52, 1.52, 1], five, five, five, five, five]);
  block(62, 3, -Math.PI / 4, 52, [four, four, four, four, three, three]);
  palms(g, trees);
}
