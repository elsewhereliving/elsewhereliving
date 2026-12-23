import * as T from "three";
import {
  box,
  rail,
  mesh,
  sphere,
  finish,
  white,
  coal,
  teak,
  linen,
  stone,
  water,
  paving,
  chair,
  pool,
  hedge,
} from "./architecture";
import { room, local, guard, lounge, boards, pane, glow, granite, garden } from "./fiveIslands";
import { shade, table, palmPot, grass, walnut } from "./estates";
import { bed } from "./bangRak";
import { palms } from "./astra";
import type { MasterPlot } from "./masterplans";

const graphite = finish("#414040"),
  red = finish("#b93722"),
  blue = finish("#258bb9"),
  copper = finish("#925239"),
  sand = finish("#e8dbc8");
function screen(g: T.Group, x: number, y: number, z: number, w: number, h: number) {
  box(g, walnut, w, h, 0.12, x, y, z);
  const n = Math.ceil(h / 0.17);
  for (let j = 0; j < n; j++) box(g, teak, w, 0.055, 0.08, x, y + 0.08 + (j * h) / n, z + 0.09);
}
function carport(g: T.Group, x: number, y: number, z: number) {
  const bay = local(g, x, y, z);
  box(bay, paving, 6.4, 0.3, 6, 0, -0.3, 0);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) box(bay, graphite, 0.14, 2.84, 0.14, side * 3, 0, end * 2.75);
    box(bay, white, 0.11, 0.025, 5, side * 2.82, 0, 0);
    box(bay, glow, 0.1, 0.06, 3, side * 1.6, 2.78, 0);
  }
  box(bay, graphite, 6.63, 0.2, 6.25, 0, 2.84, 0);
}
export function exercise(g: T.Group) {
  box(g, graphite, 2.12, 0.21, 1, -1, 0, 0);
  for (const z of [-0.43, 0.43]) box(g, coal, 0.07, 1.17, 0.06, -1.8, 0.18, z);
  box(g, graphite, 0.41, 0.12, 1, -1.8, 1.29, 0);
  box(g, coal, 0.6, 0.43, 1.7, 1, 0, 0);
  for (const s of [-1, 1]) {
    box(g, graphite, 0.1, 1.72, 0.1, 1 + s * 0.77, 0, -0.67);
    box(g, coal, 0.2, 0.56, 0.56, 1 + s * 0.95, 1.04, -0.67);
  }
  box(g, stone, 2.35, 0.06, 0.06, 1, 1.28, -0.67);
}
// Common entry road uphill. Looking at the homes from the bay, the completed
// house is on the right with its long pool running along the left lot edge.
export const chawengPlots: MasterPlot[] = [
  {
    id: "chaweng-hills-2bed-office-seaview-pool-villa",
    title: "Two bedrooms + office",
    n: "2BR",
    x: 10.6,
    z: 0,
    y: 3.8,
    yaw: 0,
    radius: 28,
    rise: 12,
    turn: -0.21,
  },
  {
    id: "chaweng-hills-3bed-offplan-seaview-pool-villa",
    title: "Three bedrooms · Off-plan",
    n: "3BR",
    x: -10.6,
    z: 0,
    y: 3.8,
    yaw: 0,
    radius: 28,
    rise: 10,
    turn: 0.15,
  },
];
export const chawengHeading = 1.59;
export function chawengHeight(dx: number, dz: number, base: number, raw: number) {
  const s = Math.sin(chawengHeading),
    c = Math.cos(chawengHeading),
    x = dx * c - dz * s,
    z = dx * s + dz * c;
  const y = base + 3.66 - 4.1 * T.MathUtils.smoothstep(z, -1, 7);
  return T.MathUtils.lerp(
    y,
    raw,
    T.MathUtils.smoothstep(Math.max(Math.abs(x) - 22, Math.abs(z) - 16), 0, 16),
  );
}
export function chawengPair(root: T.Group) {
  box(root, stone, 45, 0.16, 4, 0, 3.58, -14);
  for (const p of chawengPlots) {
    const g = local(root, p.x, p.y, p.z),
      done = p.n === "2BR";
    const main = local(g, -2, 0, -0.7);
    box(g, granite, 16.8, 4.2, 6.7, 0, -4.45, 1.6);
    for (const x of [-8.04, -4.95, -1, 3.66, 8.04]) box(g, graphite, 0.34, 4.21, 0.38, x, -4.45, 7.76);
    box(g, graphite, 16.7, 0.45, 0.5, 0, -0.79, 7.76);
    const width = done ? 3.24 : 8.26;
    box(g, stone, width, 1.5, done ? 7.8 : 3.16, done ? -6.65 : -4.05, -1.76, done ? 4.46 : 6.77);
    garden(
      local(g, 0, -4.21, 0),
      Array.from({ length: 12 }, (_, i) => [-8 + i * 1.42, 9.47, 1.56 + 0.62 * Math.cos(i)]),
    );
    box(g, paving, 17, 0.35, 16, 0, -0.35, 0.4);
    for (let i = 0; i < 2; i++) {
      const deck = local(main, 0, i * 3.52, 0);
      box(deck, graphite, 10.5, 0.23, 8, 0, -0.23, -3);
      box(deck, graphite, 10, 3.32, 0.18, 0, 0, -6.9);
      for (const s of [-1, 1]) {
        box(deck, graphite, 0.2, 3.32, 7, s * 4.9, 0, -3.5);
        box(deck, pane, 4.6, 3.05, 0.04, s * 2.38, 0, 0).castShadow = false;
        for (const k of [0.1, 2.45, 4.7]) box(deck, coal, 0.065, 3.27, 0.08, s * k, 0, 0.03);
        box(deck, linen, 0.37, 3.18, 0.15, s * 4.51, 0, -0.19);
      }
      box(deck, boards, 9.6, 0.07, 6.9, 0, -0.06, -3.48);
      if (i) {
        bed(deck, -2.4, -4.62);
        box(deck, walnut, 0.13, 3.35, 6.9, 0, 0, -3.5);
        if (done) {
          lounge(deck, 2.42, -2.72);
          box(deck, walnut, 2.62, 0.75, 0.8, 2.6, 0, -6.35);
        } else bed(deck, 2.45, -4.58);
        guard(deck, 10.36, 0.96);
      } else {
        lounge(deck, -2.48, -2.58);
        table(deck, 2.16, 0, -2.87, 3.36);
        box(deck, coal, 8.6, 1, 0.78, 0, 0, -6.42);
        box(deck, linen, 8.72, 0.09, 0.88, 0, 1, -6.42);
        for (let j = 0; j < 4; j++) box(deck, teak, 9.6, 0.23, 0.33, 0, 3.06, -1 - j * 1.6);
      }
    }
    for (let i = 0; i < 13; i++) box(main, copper, 0.09, 6.92, 0.16, 4.98 - i * 0.093, 0, 0.17);
    const roof = local(main, 0, 6.93, -3.1);
    roof.rotation.x = -0.065;
    box(roof, walnut, 11.6, 0.15, 9.4, 0, -0.15, 0);
    box(roof, graphite, 11.8, 0.18, 9.52, 0, 0, 0);
    if (done)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 3; j++) box(roof, coal, 1.15, 0.06, 1.66, (i - 3.5) * 1.19, 0.19, (j - 1) * 1.71);
    else
      for (let i = 0; i < 19; i++)
        mesh(main, sphere, hedge, -4.8 + i * 0.52, 3.47, 1.02).scale.set(
          0.36,
          0.15 + 0.34 * Math.abs(Math.sin(i)),
          0.25,
        );
    const wing = local(g, 5.86, 0, done ? 5.18 : 5.8, done ? -0.48 : -0.18);
    // Folding glazing meets at the open corner visible in the completed pavilion.
    box(wing, walnut, 5.02, 3.36, 0.16, 0, 0, -6.64);
    box(wing, graphite, 0.18, 3.36, 6.7, 2.43, 0, -3.35);
    box(wing, graphite, 0.18, 3.36, 3.2, -2.43, 0, -5.1);
    bed(wing, 0, -4.72);
    for (const side of [-1, 1]) {
      const leaf = local(wing, side * 2.04, 0, side === -1 ? -3.12 : 0.06, side * 0.86);
      box(leaf, pane, 1.15, 3.24, 0.05, 0, 0, 0).castShadow = false;
      for (const edge of [-1, 1]) box(leaf, coal, 0.06, 3.26, 0.06, edge * 0.56, 0, 0);
      box(leaf, coal, 1.16, 0.06, 0.06, 0, 3.21, 0);
    }
    box(wing, coal, 5.02, 0.24, 0.14, 0, 3.15, 0);
    box(wing, coal, 0.15, 0.24, 3.62, -2.43, 3.15, -1.73);
    box(wing, graphite, 6, 0.23, 8, 0, 3.37, -3.2).rotation.x = -0.055;
    box(wing, boards, 5.3, 0.17, 7.8, 0, -0.16, -2.97);
    const sx = done ? 1.16 : -5;
    shade(g, sx, 0, 1.58, 3.8, 4, teak);
    table(g, sx, 0, 1.61, 2.4);
    water(g, done ? -6.65 : -4.05, done ? 4.22 : 6.74, done ? 3 : 8, done ? 8 : 3, 0, graphite);
    box(g, pool, done ? 3 : 8, 0.62, 0.06, done ? -6.65 : -4.05, -0.49, 8.37);
    for (const x of [0.22, 1.63]) chair(g, x, 6.18, 0.02);
    guard(local(g, 4.39, 0, 8.33), 7.97, 0);
    carport(g, 6.21, -0.04, -8.86);
    garden(g, [
      [4.4, 7.53, 0.73],
      [5.62, 7.54, 0.85],
      [6.85, 7.6, 0.66],
    ]);
    palms(local(g, 0, -4, 0), [
      [-9, 8, 6],
      [9.36, 9, 7],
    ]);
  }
}

// Bang Por. Tall clerestories, thin sloping eaves and a shaded outdoor room.
function canopy(g: T.Group, x: number, z: number, w: number, d: number) {
  const r = local(g, x, 5, z);
  r.rotation.x = -0.104;
  box(r, boards, w, 0.14, d, 0, -0.14, 0);
  box(r, copper, w + 0.12, 0.2, d + 0.1, 0, 0, 0);
  for (let j = -2; j <= 2; j++) box(r, glow, 0.12, 0.04, 0.12, (j * w) / 5, -0.17, d / 2 - 0.7);
}
function greatRoom(parent: T.Group, x: number, dark: boolean) {
  const g = local(parent, x, 0, 0);
  box(g, white, 10, 4.55, 0.2, 0, 0, -7.55);
  for (const s of [-1, 1]) {
    box(g, white, 0.21, 4.42, 7.6, s * 4.92, 0, -3.8);
    box(g, white, 0.21, 0.8, 7.58, s * 4.92, 4.08, -3.76).rotation.x = -0.104;
    box(g, white, 0.25, 5.21, 0.23, s * 4.9, 0, 0);
    box(g, pane, 1.47, 3.12, 0.05, s * 4.02, 0, 0.02).castShadow = false;
    box(g, white, 0.09, 2.07, 0.12, s * 2.4, 3.21, 0.04);
  }
  box(g, pane, 9.8, 2.07, 0.05, 0, 3.22, 0).castShadow = false;
  box(g, white, 10, 0.24, 0.21, 0, 3.04, 0);
  box(g, dark ? coal : boards, 8.75, 1, 0.79, 0, 0, -6.96);
  box(g, dark ? coal : boards, 8.75, 0.87, 0.58, 0, 1.75, -7.06);
  box(g, white, 8.8, 0.07, 0.86, 0, 1, -6.95);
  lounge(g, 2.34, -3.18);
  table(g, -2.21, 0, -2.64, 3.24);
  canopy(g, 0, -3, 11.35, 10.1);
}
function slattedSala(g: T.Group, x: number, z: number, hanging: boolean) {
  const s = local(g, x, 0, z);
  box(s, boards, 4.52, 0.24, 4.93, 0, -0.21, 0);
  shade(s, 0, 0, 0, 4.48, 4.86, teak);
  for (let j = 0; j < 18; j++) box(s, teak, 0.09, 0.1, 4.82, -2.2, 0.16 + j * 0.169, 0);
  lounge(s, 0, -1.35);
  if (hanging) {
    box(s, teak, 0.04, 1.76, 0.04, 1.06, 1.46, 1.21);
    for (let j = -4; j <= 4; j++) {
      const loop = mesh(s, new T.TorusGeometry(0.66, 0.022, 5, 20), teak, 1.06, 1.11, 1.21);
      loop.rotation.y = j * 0.31;
      loop.scale.y = 1.21;
    }
    mesh(s, sphere, linen, 1.06, 0.61, 1.21).scale.set(0.62, 0.22, 0.57);
  }
}
const emerald = finish("#096250");
function officeTerraces(g: T.Group) {
  for (const x of [-4.83, 0.35]) {
    for (let i = 0; i < 32; i++) box(g, teak, 0.88, 0.085, 0.1, x, 0.09 + i * 0.161, 0.14);
    for (const s of [-1, 1]) box(g, white, 0.045, 5.2, 0.13, x + s * 0.46, 0, 0.14);
  }
  box(g, white, 1.23, 3.15, 0.2, 7.84, -3.67, 8.12);
  box(g, boards, 10.72, 0.18, 2.12, 7.42, -0.16, 7.54);
  box(g, white, 10.75, 0.25, 2.18, 7.42, -0.41, 7.54);
  for (const [y, z] of [
    [0.02, 8.56],
    [-3.65, 9.97],
  ]) {
    for (let j = 0; j < 7; j++) box(g, teak, 0.055, 1, 0.06, 2.66 + j * 1.63, y, z);
    for (const level of [0.24, 0.52, 0.78, 1])
      box(g, teak, 9.87, level === 1 ? 0.06 : 0.014, 0.06, 7.55, y + level, z);
    for (const x of [8.91, 11.25]) {
      mesh(g, sphere, emerald, x, y + 0.26, z - 0.91).scale.set(0.65, 0.31, 0.68);
      mesh(g, sphere, emerald, x, y + 0.49, z - 1.25).scale.set(0.61, 0.51, 0.38);
    }
  }
  for (const x of [3.2, 7.48]) box(g, white, 0.23, 3.16, 0.24, x, -3.67, 8.08);
  box(g, pane, 1.19, 3.06, 0.05, 3.89, -3.64, 8.05).castShadow = false;
  for (let j = 0; j < 10; j++) box(g, paving, 1.32, 0.06, 0.48, 1.95, 0, -j * 0.63);
  for (const x of [1.12, 2.72]) palmPot(g, x, 0, -0.54, 0.94);
  garden(
    local(g, 0, -4.35, 0),
    Array.from({ length: 12 }, (_, i) => [-12 + i * 1.17, 10.82, 2.35 + 0.45 * Math.cos(i)]),
  );
}
function flight(parent: T.Group, count: number, glassX: number) {
  const rise = 3.67 / 21,
    run = 0.28,
    width = 1.24;
  for (let i = 0; i < count; i++) {
    const z = (i + 0.5) * run,
      y = -(i + 1) * rise;
    box(parent, boards, width, 0.05, run + 0.01, 0, y - 0.05, z);
    box(parent, boards, width, rise, 0.035, 0, y, i * run + 0.0175);
    box(parent, white, width, 0.32, run, 0, y - 0.37, z);
    if (i % 2 === 0) box(parent, glow, 0.055, 0.04, 0.012, 0, y + 0.09, i * run - 0.006);
  }
  const glass = new T.Shape();
  const d = count * run,
    h = count * rise;
  glass.moveTo(0, -0.16);
  glass.lineTo(d, -h - 0.16);
  glass.lineTo(d, 1 - h);
  glass.lineTo(0, 1);
  glass.closePath();
  const panel = mesh(
    parent,
    new T.ExtrudeGeometry(glass, { depth: 0.025, bevelEnabled: false }),
    rail,
    glassX,
    0,
    0,
  );
  panel.rotation.y = -Math.PI / 2;
}
// The two resale floor plans show independent entries to the lower wings.
function gardenAccess(g: T.Group) {
  // Leave the stairwells open between the main rooms and the raised decks.
  for (const [x, z, w, d] of [
    [0, -3.94, 26, 8.12],
    [2.34, 0.74, 14.6, 1.24],
    [-12.56, 0.74, 0.88, 1.24],
    [-1.82, 1.98, 22.36, 1.24],
    [0, 5.3, 26, 5.4],
  ])
    box(g, paving, w, 0.42, d, x, -0.42, z);
  box(g, stone, 24, 4.13, 8.12, 0, -4.54, -3.94);
  box(g, white, 25.9, 0.13, 5.32, 0, -0.54, 5.34);

  // Straight timber flight alongside the kitchen. The landing feeds both suites.
  flight(local(g, -5, 0, 0.74, -Math.PI / 2), 21, 0.61);
  box(g, boards, 8, 0.2, 2.48, -9, -3.87, 1.36);
  guard(local(g, -12.96, -3.67, 1.36, Math.PI / 2), 2.48, 0);
  guard(local(g, -8.54, 0, 0.12), 7.08, 0);
  guard(local(g, -8.54, 0, 1.36), 7.08, 0);
  // Two flights beside the principal suite, returning under the sala.
  flight(local(g, 9.64, 0, 0.74, Math.PI / 2), 10, -0.61);
  const mid = (-3.67 * 10) / 21;
  box(g, boards, 1.24, 0.24, 2.48, 13.06, mid - 0.24, 1.36);
  guard(local(g, 13.64, mid, 1.36, Math.PI / 2), 2.48, 0);
  for (const z of [0.14, 2.56]) guard(local(g, 13.06, mid, z), 1.22, 0);
  flight(local(g, 12.44, mid, 1.98, -Math.PI / 2), 11, -0.61);
  box(g, boards, 3.96, 0.2, 1.98, 7.38, -3.87, 1.11);
  guard(local(g, 11.04, 0, 0.12), 2.8, 0);
  guard(local(g, 11.18, 0, 2.6), 3.64, 0);
  box(g, white, 1.24, 2.54, 2.48, 13.06, -4.52, 1.36);
  box(g, boards, 1.12, 0.2, 0.5, 8.84, -3.87, 2.35);
  // The roof plan extends a separate canopy over the car and bike bay.
  const bay = local(g, -11.69, 0, -4.95);
  box(bay, stone, 5.34, 4.46, 7.9, 0, -4.5, 0);
  box(bay, paving, 5.34, 0.09, 7.9, 0, -0.08, 0);
  for (const x of [-2.48, 2.48]) for (const z of [-3.7, 3.7]) box(bay, white, 0.22, 3.04, 0.22, x, 0, z);
  box(bay, boards, 5.75, 0.16, 8.42, 0, 3.04, 0);
  box(bay, graphite, 5.87, 0.16, 8.52, 0, 3.2, 0);
  for (const x of [-1.65, 1.65]) for (const z of [-2.6, 2.6]) box(bay, glow, 0.16, 0.03, 0.16, x, 3.02, z);
  for (const x of [-2.12, -0.36, 2.1]) box(bay, white, 0.05, 0.012, 5.25, x, 0.012, -0.66);
  for (const z of [-3.38, -1.54, 0.3]) box(bay, white, 1.76, 0.012, 0.05, -1.24, 0.012, z);
  box(bay, stone, 5.34, 4.46, 5.1, 0, -4.5, -6.5);
  box(bay, paving, 5.34, 0.09, 5.1, 0, -0.08, -6.5);
}

function officeAccess(g: T.Group) {
  // The lobby exits the outer side of the bedroom wing. Seven risers
  // in each direction wrap the stair around a central opening.
  box(g, paving, 25, 0.42, 16, -0.5, -0.42, 0);
  box(g, paving, 1, 0.42, 2, 12.5, -0.42, 7);
  box(g, stone, 15, 4.13, 10, -4.5, -4.54, -3);
  const h = 3.67 / 3;
  flight(local(g, 12, 0, -1.32, Math.PI / 2), 7, 0.61);
  box(g, boards, 1.24, 0.22, 1.24, 14.58, -h - 0.22, -1.32);
  flight(local(g, 14.58, -h, -1.94, Math.PI), 7, 0.61);
  box(g, boards, 1.24, 0.22, 1.24, 14.58, -2 * h - 0.22, -4.52);
  flight(local(g, 13.96, -2 * h, -4.52, -Math.PI / 2), 7, 0.61);
  for (const [z, y] of [
    [-1.32, -h],
    [-4.52, -2 * h],
  ]) {
    guard(local(g, 15.16, y, z, Math.PI / 2), 1.24, 0);
    guard(local(g, 14.58, y, z + (z > -2 ? 0.6 : -0.6)), 1.24, 0);
    box(g, white, 0.2, 4.51 + y, 0.2, 15.06, -4.51, z);
  }
  box(g, white, 0.17, 4.61, 4.44, 15.23, -4.52, -2.92);
  box(g, white, 3.3, 4.54, 0.18, 13.64, -4.54, -5.21);
  box(g, white, 3.3, 4.54, 0.16, 13.64, -4.54, -0.62);
  box(g, boards, 3.2, 0.22, 4.5, 13.9, -3.89, -2.92);
  box(g, boards, 9.3, 0.22, 7.4, 7.65, -3.89, -1.6);
  box(g, white, 9.3, 3.25, 0.16, 7.65, -3.67, -5.3);
  box(g, white, 0.16, 3.25, 5.98, 12.23, -3.67, -0.89);
  box(g, boards, 2.18, 0.74, 0.42, 10, -3.67, -5);
  for (const x of [9.25, 10, 10.75]) box(g, walnut, 0.48, 0.66, 0.05, x, -2.36, -5.17);
}

// A rear entrance from the stair lobby leaves the sea-facing sliders clear.
function walkInSuite(g: T.Group, x: number, w: number, depth = 6) {
  const suite = local(g, x, -3.67, 8.1);
  box(suite, boards, w, 0.15, depth, 0, -0.15, -depth / 2);
  for (const s of [-1, 1]) {
    box(suite, white, 0.16, 3.13, depth, s * (w / 2 - 0.08), 0, -depth / 2);
    box(suite, pane, w * 0.32, 3.12, 0.05, s * w * 0.31, 0, 0);
    box(suite, white, 0.055, 3.12, 0.08, s * w * 0.15, 0, 0);
    box(suite, linen, 0.27, 3.1, 0.18, s * (w / 2 - 0.3), 0, -0.2);
  }
  box(suite, teak, w - 1.2, 3.13, 0.14, 0.6, 0, 0.07 - depth);
  box(suite, white, 1.2, 0.9, 0.14, (-w + 1.2) / 2, 2.23, 0.07 - depth);
  bed(suite, 0.27, -3.97);
}
// The listing shows the first timber flight running across the facade behind
// the grill. The return and the lower doorway are estimated from the landing.
function bedroomSteps(g: T.Group) {
  const rise = 3.67 / 21,
    width = 1.24;
  // Cut the terrace back between the living room and the poolside pergola.
  box(g, paving, 22.2, 0.42, 16, 1.9, -0.42, 0);
  box(g, paving, 3.8, 0.42, 8.2, -11.1, -0.42, -3.9);
  box(g, paving, 3.8, 0.42, 6.56, -11.1, -0.42, 4.72);
  box(g, white, 4.4, 2.25, 0.16, -11.4, -2.25, 0.12);
  flight(local(g, -9.2, 0, 0.82, -Math.PI / 2), 11, 0.61);
  box(g, boards, width, 0.22, width, -12.9, -11 * rise - 0.22, 0.82);
  guard(local(g, -13.49, -11 * rise, 0.82, Math.PI / 2), width, 0);
  guard(local(g, -12.9, -11 * rise, 0.23), width, 0);
  flight(local(g, -12.9, -11 * rise, 1.44), 10, -0.61);
  box(g, boards, 1.55, 0.24, 1.4, -12.745, -3.91, 4.94);
  box(g, white, 1.55, 1.18, 1.4, -12.745, -5.09, 4.94);
  box(g, white, 1.24, 2.94, 1.24, -12.9, -5.08, 0.82);
  box(g, white, 0.34, 3.13, 2.8, -12.13, -3.67, 2.84);
  guard(local(g, -13.49, -3.67, 4.94, Math.PI / 2), 1.4, 0);
  guard(local(g, -12.745, -3.67, 5.61), 1.55, 0);
  // Poolside grille and glass screen above the stairwell.
  box(g, coal, 1.45, 0.87, 0.65, -10.15, 0, 1.96);
  box(g, stone, 1.58, 0.13, 0.72, -10.15, 0.87, 1.96);
  box(g, graphite, 1.26, 0.32, 0.55, -10.15, 1, 1.96);
  box(g, rail, 1.9, 1, 0.035, -10.15, 0, 1.46);
}
function lowerSuite(g: T.Group) {
  const suite = local(g, -10.27, -3.67, 8.08);
  box(suite, boards, 3.6, 0.16, 5.84, 0, -0.16, -2.92);
  box(suite, teak, 3.6, 3.13, 0.16, 0, 0, -5.76);
  box(suite, white, 0.18, 3.13, 5.84, 1.71, 0, -2.92);
  // Leave an actual opening onto the lower landing.
  box(suite, white, 0.18, 3.13, 2.27, -1.71, 0, -4.705);
  box(suite, white, 0.18, 3.13, 2.55, -1.71, 0, -1.275);
  box(suite, white, 0.18, 0.88, 1.02, -1.71, 2.25, -3.06);
  bed(suite, 0.07, -4.32);
  for (const side of [-1, 1]) {
    box(suite, pane, 1.14, 3.1, 0.04, side * 1.14, 0, 0);
    box(suite, white, 0.07, 3.1, 0.09, side * 0.57, 0, 0);
    box(suite, linen, 0.24, 3.1, 0.12, side * 1.54, 0, -0.13);
  }
  box(suite, boards, 3.6, 0.23, 1.26, 0, -0.23, 0.63);
  guard(suite, 3.6, 1.22);
  guard(local(suite, -1.78, 0, 0.61, Math.PI / 2), 1.22, 0);
}
function bangPor(root: T.Group, kind: "new" | "office" | "garden") {
  const wide = kind === "garden",
    office = kind === "office";
  const g = local(root, 0, 4.1, 0);
  if (kind === "new") bedroomSteps(g);
  else if (office) officeAccess(g);
  else gardenAccess(g);
  if (kind === "new") {
    box(g, stone, 24, 4.13, 8.04, 0, -4.54, -3.98);
    box(g, stone, 21.2, 4.13, 1.96, 1.4, -4.54, 1.02);
    box(g, white, 2.8, 3.2, 0.16, -10.6, -3.62, 1.52);
  }
  // Screen only the service bays below each terrace.
  if (wide) {
    screen(g, 0, -4.4, 7.8, 10, 3.97);
    screen(g, 11.15, -4.4, 7.8, 3.35, 3.97);
  } else if (office) screen(g, -4.97, -4.4, 7.8, 15.8, 3.97);
  else {
    // New build, sea elevation: only the bay below the pergola is glazed.
    screen(g, -3.27, -4.4, 7.8, 10.4, 3.97);
    screen(g, 7.43, -3.12, 7.8, 11, 2.69);
    box(g, walnut, 11, 0.19, 0.22, 7.43, -4.14, 7.8);
  }
  for (const x of [-12.64, -6, 0, office ? 7.55 : 6, 12.64])
    if (!wide && (kind !== "new" || x !== -12.64)) box(g, walnut, 0.23, 3.97, 5.8, x, -4.4, 4.89);
  if (!wide) box(g, white, 25.9, 0.13, 6, 0, -0.54, 5);
  greatRoom(g, -4, office);
  const z = wide ? 0 : 6.6;
  const wing = local(g, 7.47, 0, z);
  if (kind === "new") {
    for (const x of [-2.63, 2.63]) room(local(wing, x, 0, 0), 5.26, 3.18, 7, "sleep", white, false);
  } else {
    if (!office) room(wing, 9, 3.18, 7, "sleep", white);
    if (office) {
      room(local(wing, -1.58, 0, 0), 5.84, 3.18, 7, "sleep", white, false);
      const study = local(wing, 2.92, 0, 0);
      box(study, white, 0.17, 3.2, 7, 1.5, 0, -3.5);
      box(study, boards, 3.16, 0.12, 7, 0, -0.11, -3.5);
      box(study, walnut, 2.4, 0.74, 0.75, 0, 0, -3.55);
      box(study, coal, 1.1, 0.68, 0.08, 0, 0.74, -3.73);
      box(study, linen, 0.68, 0.52, 0.68, 0, 0, -2.6);
      box(study, linen, 0.68, 0.58, 0.12, 0, 0.52, -2.28);
      box(study, pane, 3.12, 3.14, 0.04, 0, 0, 0);
      box(study, white, 3.16, 0.16, 0.19, 0, 3.06, 0);
      room(local(wing, 0, 0, -13.4, Math.PI), 9, 3.25, 4.76, "sleep", white);
      box(wing, white, 9, 0.28, 6.4, 0, 3.25, -10.2);
      shade(g, -11.1, 0, -3.32, 3.9, 6.5, teak);
      for (const x of [-4.95, -3.19, -1.43]) chair(g, x, 1.5, 0.04);
      box(g, white, 10.66, 1.24, 0.29, -3.27, -1.48, 7.94);
      for (const x of [3, 7.5, 12.2]) box(g, white, 0.24, 0.68, 0.24, x, -4.44, 9.72);
      officeTerraces(g);
    }
  }
  if (!wide) {
    box(wing, white, office ? 9 : 10.52, 0.18, 0.14, 0, 3.1, 0.06);
    for (const x of office ? [-4.16, 3.9] : [-4.94, 4.94]) {
      box(wing, linen, 0.46, 4.93, 0.18, x, 0, -0.28);
    }
  }
  const width = kind === "new" ? 10.52 : 9;
  box(wing, pane, width, 2, 0.06, 0, 3.18, 0).castShadow = false;
  for (const x of [-width / 2 + 0.1, office ? 1.34 : 0, width / 2 - 0.1])
    box(wing, white, 0.23, 2.03, 0.19, x, 3.18, 0);
  for (const x of [-width / 2 + 0.1, width / 2 - 0.1]) {
    box(wing, white, 0.2, 1.27, 7, x, 3.18, -3.5);
    box(wing, white, 0.2, 0.8, 7, x, 4.08, -3.5).rotation.x = -0.104;
  }
  box(wing, white, width, 1.35, 0.15, 0, 3.18, -6.95);
  canopy(wing, 0, -3.23, wide ? 10.4 : 11.48, 9.25);
  if (!office) guard(local(g, 7.5, 0, 7.94), 10.65, 0);
  const px = wide ? -0.55 : -3.27;
  water(g, px, 5.36, wide ? 11 : 10.4, kind === "new" ? 4.9 : 4.56, 0);
  box(g, pool, wide ? 11 : 10.4, 0.31, 0.09, px, -0.21, 7.99);
  slattedSala(g, wide ? 7.43 : -10.71, 5.18, !wide);
  if (wide) {
    // Lower level plan: twin suites under the dining deck, third below the sala.
    for (const x of [-11, -7, 7.4]) walkInSuite(g, x, 4, x < 0 ? 5.5 : 6);
    box(g, boards, 8, 0.38, 8, -10, -0.25, 5.62);
    guard(local(g, -10, 0, 9.65), 8, 0);
    table(g, -10, 0.14, 3.59, 4.1);
    lounge(local(g, -10, 0.14, 6.94), 0, 0);
    box(g, grass, 9, 0.25, 2, -10, -0.52, 10.61);
    for (const x of [-3, -1.3, 0.4, 2.1]) mesh(g, sphere, linen, x, 0.34, 2.94).scale.set(0.68, 0.46, 0.94);
    box(g, boards, 8, 0.33, 2, -10, -4, 9);
    guard(local(g, -10, -3.67, 10), 8, 0);
  } else {
    if (!office) for (const x of [-6.4, -4.74, -3.08, -1.42]) chair(g, x, 1.46, 0.04);
    if (office) {
      walkInSuite(g, 10, 4.63);
      box(g, boards, 4.7, 0.22, 6.12, 5.33, -3.89, 5.08);
      box(g, white, 3.46, 3.13, 0.14, 4.71, -3.67, 2.12);
      box(g, white, 0.22, 3.25, 6, 3.02, -3.67, 5.1);
      box(g, blue, 3.51, 0.05, 3.18, 5.33, -3.67, 5.8);
      exercise(local(g, 5.33, -3.67, 6.5));
      box(g, boards, 10, 0.35, 2.1, 7.6, -4, 9);
      box(g, white, 10, 0.26, 2.12, 7.6, -4.23, 9);
      for (const x of [-11.8, -9.59]) {
        box(g, walnut, 2.19, 0.15, 2.6, x, -0.15, 9);
        for (let i = 0; i < 13; i++) box(g, coal, 0.075, 0.05, 2.42, x - 1 + i * 0.16, 0, 9);
        mesh(g, sphere, blue, x, 0.22, 9).scale.set(0.71, 0.28, 0.7);
      }
    } else {
      lowerSuite(g);
      // Rear main-floor bedroom with a plain roof.
      room(local(g, 9.22, 0, -7.74, Math.PI), 5.96, 3.12, 6.9, "sleep", white);
      box(g, white, 4.04, 3.12, 6.9, 4.22, 0, -4.29);

      box(g, white, 10.21, 0.19, 7.05, 7.2, 3.12, -4.29);
    }
  }
  if (kind !== "new") for (let j = 0; j < 8; j++) box(g, teak, 2, 0.13, 0.16, 2, 3.09, -0.32 - j * 0.47);
  if (!office)
    garden(
      root,
      Array.from({ length: 16 }, (_, i) => [i * 1.7 - 13, 11.8, 0.98 + 0.3 * Math.sin(i)]),
    );
  palms(root, [
    [kind === "new" ? -21 : -14.3, 4, 7],
    [wide ? 18 : 14.2, 6, 6],
    [kind === "new" ? 14 : 19, 0, 8],
  ]);
}
export function porNew(g: T.Group) {
  bangPor(g, "new");
}
export function porOffice(g: T.Group) {
  bangPor(g, "office");
}
export function porGarden(g: T.Group) {
  bangPor(g, "garden");
}

// Bophut White House: long hipped veranda and a second, lower garden wing.
function hip(g: T.Group, x: number, z: number, w: number, d: number) {
  const roof = local(g, x, 3.31, z);
  box(roof, white, w, 0.14, d, 0, -0.14, 0);
  const a = w / 2,
    b = d / 2,
    r = Math.max(0.1, a - b),
    h = 1.85;
  const faces: number[] = [];
  for (const s of [-1, 1]) {
    faces.push(
      -a,
      0,
      b * s,
      a,
      0,
      b * s,
      r,
      h,
      0,
      -a,
      0,
      b * s,
      r,
      h,
      0,
      -r,
      h,
      0,
      s * a,
      0,
      b,
      s * a,
      0,
      -b,
      s * r,
      h,
      0,
    );
    for (let i = 0; i < 17; i++) {
      const f = i / 17;
      box(roof, graphite, w - (w - 2 * r) * f, 0.065, 0.11, 0, h * f, b * s * (1 - f));
      box(roof, graphite, 0.11, 0.065, d * (1 - f), s * (a - (a - r) * f), h * f, 0);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(faces, 3));
  geo.computeVertexNormals();
  const slate = finish("#636771");
  slate.side = T.DoubleSide;
  mesh(roof, geo, slate, 0, 0, 0);
}
export function whiteHouse(root: T.Group) {
  const top = local(root, 0, 4.04, 0);
  box(root, white, 29, 4.1, 10, 0, -0.42, -3);
  box(top, paving, 29, 0.37, 17, 0, -0.37, 0.5);
  box(top, white, 16, 3.22, 0.24, 5, 0, -7.84);
  for (const x of [-3, 13]) box(top, white, 0.23, 3.22, 8, x, 0, -4);
  box(top, coal, 7.4, 2.75, 0.74, 8.94, 0, -7.32);
  box(top, white, 5.48, 1, 0.99, 8, 0, -5.53);
  box(top, white, 5.2, 1.1, 0.12, 9, 1, -6.9);
  table(top, 8, 0, -2.45, 3.54);
  lounge(top, 0.92, -3.83);
  hip(top, 5, -2.6, 17.83, 11.5);
  for (let j = 0; j < 5; j++) {
    const x = -2.94 + j * 4;
    mesh(top, new T.CylinderGeometry(0.155, 0.155, 3.19, 16), white, x, 1.59, 2.53);
    box(top, white, 0.19, 3.2, 0.19, x, 0, 0);
    if (j < 4) box(top, pane, 1.6, 3.14, 0.04, x + 0.9, 0, 0).castShadow = false;
  }
  table(top, 6.5, 0, 1.28, 3.13);
  for (const x of [-1, 3.54, 10.35]) palmPot(top, x, 0, 2.28, 1.14);
  for (const x of [-12, -7]) room(local(top, x, 0, 1), 5, 3.19, 8, "sleep", white);
  hip(top, -9.5, -2.56, 10.8, 10.74);
  guard(local(top, -9.5, 0, 2.67), 10, 0);
  water(top, 3.3, 5.98, 12.1, 4.95, 0);
  box(top, pool, 12.1, 0.7, 0.11, 3.3, -0.57, 8.59);
  for (let i = 0; i < 5; i++) box(top, sand, 0.32, 0.015, 2, -2.41 + i * 0.35, 0.149 - i * 0.004, 5.78);
  for (let i = 0; i < 4; i++) chair(local(top, 11.73, 0, 3.74 + i * 1.31, -Math.PI / 2), 0, 0);
  for (const y of [0, 1.84]) box(top, granite, 0.34, 1.14, 7.4, 14, y, 5);
  for (const z of [1.42, 8.6]) box(top, granite, 0.34, 2.1, 0.27, 14, 0, z);
  carport(top, -0.5, 0, -11.25);
  box(top, teak, 2.64, 2.89, 0.2, -0.44, 0, -8.06);
  box(top, coal, 0.08, 1.14, 0.07, -0.35, 0.81, -8.19);
  for (const x of [3.6, 8.2, 11.8, -7, -12]) {
    box(top, graphite, 2.83, 1.42, 0.19, x, 1.06, -7.99);
    for (let j = -5; j <= 5; j++) box(top, teak, 0.09, 1.48, 0.13, x + j * 0.25, 1.03, -8.1);
  }
  box(top, paving, 7, 0.28, 6, -0.5, -0.28, -17.1);
  box(top, paving, 5, 0.33, 8, -0.5, -0.33, -10);
  const lawn = local(root, 0, 0, 0);
  box(lawn, grass, 34, 0.33, 14, 0, -0.34, 11.5);
  for (const x of [-11, -5, 1]) room(local(root, x, 0.1, 7.6), 6, 3.57, 6, "sleep", white);
  room(local(root, 7, 0.1, 7.6), 6, 3.57, 6, "living", white);
  box(root, granite, 3.6, 3.57, 6, 12.2, 0.1, 4.6);
  for (let j = 0; j < 22; j++) box(root, paving, 2.3, 4.04 - j * 0.18, 0.31, 11.98, 0, 9 + j * 0.31);
  box(root, white, 0.19, 4.05, 6.9, 13.19, 0, 12.1);
  box(root, paving, 24, 0.4, 2, -2, -0.3, 8.62);
  const studio = local(root, -12, 0.12, 14.4);
  room(studio, 6, 3.17, 4.68, "living", white);
  hip(studio, 0, -2.15, 7.33, 6.43);
  box(studio, walnut, 2, 0.95, 0.58, 1.65, 0, -4.27);
  for (let j = 0; j < 3; j++) chair(root, -1 + 1.5 * j, 13, 0.02);
  palms(root, [
    [-7, 15, 6],
    [7, 16, 7.2],
    [15, 12, 7],
    [-16, 6, 9],
    [15.6, 5, 8],
  ]);
  garden(
    root,
    Array.from({ length: 16 }, (_, i) => [i * 2 - 15, 18, 0.72 + 0.3 * Math.sin(i)]),
  );
}

// Curved overflow face follows the pool arc across the projecting lower floor.
function crescent(g: T.Group) {
  const line = (t: number) => new T.Vector3(1 + 6.65 * t, 0, 9.07 - 2.23 * t * t);
  const outline = new T.Shape();
  outline.moveTo(-2.9, -3.14);
  outline.lineTo(7.65, -3.14);
  for (let j = 32; j >= 0; j--) {
    const v = line(j / 16 - 1);
    outline.lineTo(v.x, -v.z);
    if (j) {
      const end = line((j - 1) / 16 - 1);
      for (const [y, h, d, m] of [
        [2.24, 2.94, 0.31, white],
        [3.92, 0.44, 0.14, stone],
      ] as const) {
        box(
          g,
          m,
          v.distanceTo(end) + 0.022,
          h,
          d,
          (v.x + end.x) / 2,
          y - h / 2,
          (v.z + end.z) / 2,
        ).rotation.y = Math.atan2(end.z - v.z, v.x - end.x);
      }
    }
  }
  outline.closePath();
  mesh(g, new T.ExtrudeGeometry(outline, { depth: 0.4, bevelEnabled: false }), pool, 0, 3.77, 0).rotation.x =
    -Math.PI / 2;
}
function theatre(g: T.Group) {
  const dark = finish("#1d142c"),
    violet = finish("#6233fa");
  violet.emissive.setHex(0x5924eb);
  box(g, dark, 6, 0.15, 7.5, 0, -0.1, 0);
  box(g, dark, 6, 3.62, 0.16, 0, 0, -3.7);
  box(g, linen, 4.9, 2.25, 0.08, 0, 0.76, -3.58);
  for (const side of [-1, 1]) box(g, coal, 0.36, 1.71, 0.19, side * 2.65, 1, -3.52);
  box(g, dark, 6, 3.6, 0.15, 0, 0, 3.71);
  for (const side of [-1, 1]) {
    box(g, dark, 0.19, 3.65, 7.5, side * 3, 0, 0);
    for (let j = 0; j < 9; j++) box(g, graphite, 0.04, 1.6, 0.72, side * 2.89, 0.97, -3.2 + j * 0.8);
    box(g, violet, 0.085, 0.06, 7.44, side * 2.85, 2.82, 0);
  }
  for (let j = 0; j < 3; j++) {
    const z = -0.9 + j * 1.47,
      y = 0.11 + j * 0.25;
    box(g, dark, 5.7, y, 1.49, 0, 0, z);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.11;
      box(g, red, 1.05, 0.38, 1, x, y, z);
      box(g, red, 1.05, 0.84, 0.21, x, y + 0.32, z + 0.43);
      for (const s of [-1, 1]) box(g, red, 0.12, 0.63, 0.85, x + s * 0.49, y, z);
    }
  }
}
export function cinemaHouse(g: T.Group) {
  box(g, white, 19, 0.45, 15.3, 0, -0.36, -1.55);
  box(g, white, 19, 0.46, 15.5, 0, 3.63, -1.48);
  for (const side of [-1, 1]) {
    box(g, white, 0.28, 3.63, 15, side * 9.36, 0, -1.5);
    box(g, white, 7.5, 3.63, 0.26, side * 5.73, 0, -8.96);
  }
  box(g, white, 18.7, 3.7, 0.27, 0, 0, 5.98);
  box(g, teak, 4, 3.5, 0.21, 0, 0, -9);
  carport(g, -3.6, 0, -12);
  for (const x of [-7, -4, -1, 2, 5, 8]) {
    box(g, graphite, 2.95, 2.28, 0.14, x, 4.92, -8.97);
    box(g, pane, 2.76, 2.1, 0.06, x, 5.01, -9.06);
    box(g, graphite, 2.95, 1.58, 0.13, x, 9.06, -9.02);
  }
  for (const y of [0, 3.57, 7.8]) box(g, coal, 2.51, 0.12, 0.11, 3.5, y, -9.32);
  for (const x of [2.28, 3.52, 4.72]) box(g, coal, 0.09, 7.87, 0.12, x, 0, -9.32);
  box(g, pane, 2.44, 7.8, 0.12, 3.5, 0, -9.24);
  box(g, paving, 13, 0.34, 7, 0, -0.31, -12.65);
  theatre(local(g, 1, 0.1, -2.3));
  exercise(local(g, -6, 0.1, -3.8));
  box(g, coal, 3, 0.79, 1.6, -5, 0.1, 1.45);
  box(g, blue, 2.85, 0.06, 1.45, -5, 0.89, 1.45);
  for (const x of [6, 8]) box(g, linen, 1, 0.7, 2.3, x, 0.1, -1);
  const deck = local(g, 0, 4.09, 0);
  box(deck, white, 19, 3.62, 0.28, 0, 0, -8.62);
  room(local(deck, -7, 0, 4.25, -0.31), 4.5, 3.59, 6.22, "sleep", white);
  room(local(deck, 7, 0, 1), 4.5, 3.59, 7.4, "sleep", white);
  box(deck, boards, 9.5, 0.11, 10, 0, -0.09, -3.68);
  lounge(deck, 2.3, -2.16);
  table(deck, -2.13, 0, -3, 3.82);
  box(deck, boards, 8.9, 1, 0.85, 0, 0, -7.67);
  box(deck, linen, 9, 0.09, 0.93, 0, 1, -7.67);
  for (const x of [-4.67, 0, 4.67]) box(deck, coal, 0.09, 3.57, 0.12, x, 0, 1.03);
  for (const x of [-3.5, 3.5]) box(deck, pane, 2.3, 3.5, 0.05, x, 0, 1);
  for (const side of [-1, 1]) {
    box(deck, white, 0.45, 3.8, 11, side * 9.24, 0, -3.26).rotation.z = -side * 0.19;
    box(deck, white, 0.6, 3.75, 4, side * 9.4, 0, 2.2).rotation.z = -side * 0.2;
  }
  box(deck, white, 20.32, 0.55, 13.3, 0, 3.54, -2.27);
  for (const [x, m] of [
    [-7, red],
    [-5.7, sand],
    [-3.8, hedge],
    [-2.6, blue],
  ] as const)
    mesh(deck, sphere, m, x, 0.31, x < -5 ? 5.4 : 2.3).scale.set(0.63, 0.43, 0.67);
  box(g, graphite, 3.9, 0.52, 0.14, 1, 0.16, 6.16);
  crescent(g);
  const top = local(g, 0, 8.18, 0);
  for (const x of [-5.6, 0, 5.6]) room(local(top, x, 0, -0.5), 5.6, 3.36, 8.44, "sleep", white);
  box(top, graphite, 17.4, 0.39, 10.6, 0, 3.34, -4.02).rotation.z = -0.052;
  for (const s of [-1, 1]) {
    const h = 3.64 - s * 0.44;
    box(top, graphite, 0.46, h, 10.48, 9.14 * s, 0, -4).rotation.z = s * 0.33;
    guard(local(top, 9.91 * s, 0, 2, Math.PI / 2), 4.6, 0);
  }
  guard(top, 20, 4.27);
  for (let j = 0; j < 4; j++) {
    for (const [floor, z] of [
      [deck, 2],
      [top, 2.72],
    ] as const) {
      const x = 0.35 + j * 1.54;
      chair(floor, x, z, 0.05);
      box(floor, blue, 0.79, 0.15, 1.86, x, 0.4, z);
      box(floor, blue, 0.8, 0.14, 0.84, x, 0.63, z - 0.55).rotation.x = 0.55;
    }
  }
  for (const [x, m] of [
    [-5, red],
    [-3.4, hedge],
    [6.74, sand],
    [8, hedge],
  ] as const)
    mesh(top, sphere, m, x, 0.33, 3.14).scale.set(0.73, 0.59, 0.64);
  palms(g, [
    [-11.7, 6, 6],
    [10.75, 8, 7],
    [-12, 9, 5],
  ]);
  garden(
    g,
    Array.from({ length: 18 }, (_, i) => [i * 1.14 - 9.6, 10.43, 0.93 + 0.33 * Math.cos(i)]),
  );
}

// Leasehold villa, gallery plan 44. All suites are on the pool floor.
// Looking inland from the water, the sala is left and the bedroom wing right.
export function porLease(root: T.Group) {
  const g = local(root, 0, 4.1, 0);
  box(g, paving, 26, 0.45, 16, 0, -0.45, 0);
  box(g, stone, 25, 4, 15, 0, -4.44, -0.1);
  screen(g, 0, -4.45, 7.72, 25.7, 4);
  for (const x of [-12.75, -8.4, 2.15, 12.75]) box(g, walnut, 0.16, 4, 0.12, x, -4.45, 7.95);
  greatRoom(g, -4, true);
  for (const x of [-8.34, 0.31])
    for (let j = 0; j < 31; j++) box(g, teak, 0.82, 0.074, 0.12, x, 0.1 + j * 0.165, 0.09);
  box(g, coal, 1.05, 0.93, 3.78, -7.24, 0, -3.39);
  box(g, white, 1.17, 0.09, 3.86, -7.24, 0.93, -3.39);
  box(g, white, 1.17, 0.93, 0.11, -7.24, 0, -1.52);
  // Screened entrance walk and connection between the pavilions.
  box(g, teak, 1.92, 2.97, 0.16, 2.02, 0, -6.59);
  for (let j = 0; j < 15; j++) box(g, boards, 1.35, 0.065, 0.4, 1.97, 0, -6 + j * 0.56);
  for (const x of [1.12, 2.88]) palmPot(g, x, 0, -0.56, 0.87);
  box(g, white, 2.48, 0.16, 2.26, 2, 2.94, -0.15);
  const wing = local(g, 7.65, 0, 5.8);
  room(local(wing, -1.91, 0, 0), 5.46, 3, 7, "sleep", white, false);
  room(local(wing, 2.73, 0, 0), 3.82, 3, 7, "sleep", white, false);
  room(local(g, 9.62, 0, -7.82, Math.PI), 5.34, 3.05, 6.62, "sleep", white);
  box(g, white, 3.94, 3.12, 6.62, 4.98, 0, -4.51);
  box(wing, white, 9.26, 0.22, 0.12, 0, 2.91, 0.06);
  box(wing, pane, 9.25, 2.19, 0.05, 0, 3, 0).castShadow = false;
  for (const x of [-4.52, 0.82, 4.52]) box(wing, white, 0.23, 2.23, 0.21, x, 3, 0.04);
  for (const x of [-4.52, 4.52]) box(wing, white, 0.23, 1.96, 7, x, 3, -3.5).rotation.x = -0.104;
  box(wing, white, 9.26, 1.55, 0.12, 0, 3, -6.94);
  canopy(wing, 0, -3.25, 11.38, 9.15);
  box(g, white, 9.46, 0.27, 6.65, 7.65, 3.1, -4.56);
  box(g, boards, 10.86, 0.42, 2.62, 7.49, -0.4, 7.1);
  for (const x of [3.14, 6.72, 8.45, 11.51])
    mesh(g, sphere, linen, x, 0.36, 6.83).scale.set(0.59, 0.44, 0.62);
  for (let j = 0; j < 7; j++) box(g, teak, 0.052, 1.06, 0.06, 2.16 + j * 1.78, 0.01, 8.33);
  for (const y of [0.22, 0.46, 0.7, 1.04])
    box(g, teak, 10.74, y === 1.04 ? 0.067 : 0.018, 0.05, 7.49, y, 8.33);
  water(g, -3.19, 5.56, 10.41, 4.74, 0.01);
  box(g, white, 10.99, 1.44, 0.45, -3.19, -1.78, 7.99);
  box(g, pool, 10.44, 0.49, 0.18, -3.19, -0.36, 8.06);
  slattedSala(g, -10.72, 5.61, true);
  box(g, boards, 4.62, 0.53, 5.25, -10.72, -0.52, 5.61);
  for (const x of [-3.06, -1.86, -0.66]) chair(g, x, 1.72, 0.04);
  box(g, coal, 1.92, 1, 0.79, -11.73, 0, 0.29);
  box(g, stone, 2, 0.1, 0.86, -11.73, 1, 0.29);
  garden(
    root,
    Array.from({ length: 27 }, (_, i) => [
      -13 + i,
      9.84 + 0.4 * Math.sin(i),
      1.3 + i * 0.045 + 0.25 * Math.cos(i),
    ]),
  );
  palms(root, [
    [-14, 2, 7],
    [14.5, 4, 8],
    [12, 11, 3],
  ]);
}
