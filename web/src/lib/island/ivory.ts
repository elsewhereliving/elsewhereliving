import * as T from "three";
import { box, white, teak, coal, stone, water, paving, hedge, finish } from "./architecture";
import { local, room, lounge, guard, garden, boards, glow } from "./fiveIslands";
import { table } from "./estates";
import { palms } from "./astra";
import type { MasterPlot } from "./masterplans";

// Keep the cinema villa fixed. The adjoining terrace faces local -X,
// with the sala at the uphill end of the shared boundary.
const terraceRise = 3.5;
export const ivoryPlots: MasterPlot[] = [
  {
    n: "10BR",
    title: "Ten-suite estate",
    id: "bophut-three-level-ten-suite-estate",
    x: 26,
    z: 18,
    y: 4.1 + terraceRise,
    yaw: -Math.PI / 2,
    radius: 55,
    rise: 23,
    turn: 0.46,
  },
  {
    n: "6BR",
    title: "Cinema villa + studio",
    id: "bophut-panoramic-cinema-resort-pool-villa",
    x: -7.35,
    z: 14,
    y: 4.1,
    yaw: 0,
    radius: 45,
    rise: 13,
    turn: -0.23,
  },
];
export function ivoryHeight(dx: number, dz: number, base: number, raw: number) {
  const c = Math.cos(3.02),
    s = Math.sin(3.02),
    x = dx * c - dz * s,
    z = dx * s + dz * c;
  const grade = terraceRise * T.MathUtils.smoothstep(x, 10.6, 13.6);
  return T.MathUtils.lerp(
    base + grade - 0.32,
    raw,
    T.MathUtils.smoothstep(Math.max(Math.abs(x - 7) - 34, Math.abs(z - 17) - 25), 0, 21),
  );
}
const tile = finish("#544840"),
  shutter = finish("#b38856"),
  basalt = finish("#807971");
function roof(g: T.Group, x: number, z: number, w: number, d: number) {
  box(g, teak, w, 0.15, d, x, 11.62, z);
  box(g, tile, w + 0.14, 0.19, d + 0.14, x, 11.77, z);
  box(g, glow, w - 0.48, 0.03, 0.07, x, 11.59, z + d / 2 - 0.28);
}
function suite(g: T.Group, x: number, y: number, z: number, w: number, screen = false) {
  room(local(g, x, y, z), w, 3.52, 6.4, "sleep", white);
  if (screen)
    for (const side of [-1, 1]) {
      const panel = local(g, x + side * (w / 2 - 0.47), y, z + 0.48, -side * 0.88);
      box(panel, teak, 1.22, 3.45, 0.075, 0, 0, 0);
      for (let j = 0; j < 19; j++) box(panel, shutter, 1.23, 0.106, 0.085, 0, 0.1 + j * 0.177, 0.055);
    }
}
function sala(g: T.Group, x: number, z: number, w: number, d: number, solid: boolean) {
  const deck = local(g, x, 4.1, z);
  box(deck, boards, w, 0.21, d, 0, -0.19, 0);
  for (const side of [-1, 1])
    for (const end of [-1, 1])
      box(
        deck,
        solid ? white : coal,
        solid ? 0.38 : 0.16,
        3.42,
        solid ? 0.38 : 0.16,
        side * (w / 2 - 0.22),
        0,
        end * (d / 2 - 0.22),
      );
  box(deck, teak, w, 0.1, d, 0, 3.39, 0);
  box(deck, solid ? white : tile, w + 0.18, solid ? 0.56 : 0.21, d + 0.18, 0, 3.49, 0);
  lounge(deck, 0, -1);
}
function home(g: T.Group, large: boolean) {
  const w = large ? 38 : 30,
    main = large ? 26 : 21,
    x = (main - w) / 2;
  // Lower garden level and the projecting stone pool wall.
  box(g, hedge, w + 5, 0.25, 25, 0, -0.38, 0);
  box(g, paving, w + 1, 0.2, 3.1, 0, -0.14, -11.2);
  box(g, basalt, w, 4.48, 5.5, 0, -0.48, -8.25);
  box(g, paving, w, 0.55, 7, 0, -0.41, -2.3);
  const count = 3;
  for (let i = 0; i < count; i++) suite(g, ((i + 0.5 - count / 2) * w) / count, 0.14, 0.9, w / count);
  box(g, paving, w, 0.46, 14, 0, 3.64, -4);
  const poolX = large ? -1 : -2,
    poolW = large ? 21 : 16,
    depth = large ? 5.9 : 6.8;
  box(g, basalt, poolW + 0.32, 3.87, depth + 0.32, poolX, -0.44, 7.4);
  box(g, large ? white : stone, poolW + 0.48, 0.55, depth + 0.46, poolX, 3.43, 7.4);
  water(g, poolX, 7.4, poolW, depth, 3.985);
  box(g, paving, w, 0.47, 1.65, 0, 3.63, 3.8);
  for (let i = 0; i < 4; i++) {
    const px = poolX - 2.55 + i * 1.7;
    box(g, tile, 0.8, 0.15, 2.1, px, 4.14, 4.7);
    box(g, tile, 0.8, 0.12, 0.95, px, 4.51, 4.02).rotation.x = 0.64;
  }
  // Recessed main floor, gallery above and the offset end pavilion.
  box(g, white, w, 7.52, 4.65, 0, 4.1, -8.64);
  for (let i = 0; i < 3; i++)
    room(
      local(g, x + ((i - 1) * main) / 3, 4.1, 0.32),
      main / 3,
      3.52,
      6.7,
      i === 0 ? "living" : i === 1 ? "kitchen" : "dining",
      white,
    );
  table(g, x, 4.1, 2.14, 4.7);
  box(g, white, main, 0.48, 9.1, x, 7.62, -2.17);
  const bays = large ? 5 : 3;
  for (let i = 0; i < bays; i++) suite(g, x + ((i + 0.5) / bays - 0.5) * main, 8.1, 0.24, main / bays, large);
  guard(local(g, x, 8.1, 2.31), main, 0);
  roof(g, x, -4.4, main + 0.96, 14.2);
  const wing = w - main - 0.9,
    wx = (w - wing) / 2,
    front = large ? 2.6 : 6.4;
  box(g, white, wing, 0.48, front + 8, wx, 7.62, (front - 6) / 2);
  suite(g, wx, 8.1, front, wing);
  box(g, white, wing, 3.52, front, wx, 8.1, -6.4 + front / 2);
  roof(g, wx, (front - 10) / 2, wing + 1.4, front + 13);
  guard(local(g, wx, 8.1, front + 0.91), wing, 0);
  box(g, paving, wing, 0.44, front + 5.6, wx, 3.66, (front - 0.4) / 2);
  room(local(g, wx, 4.1, 0), wing, 3.52, 6.4, large ? "sleep" : "living", white);
  for (const side of [-1, 1]) box(g, coal, 0.24, 3.52, 0.24, wx + side * (wing / 2 - 0.5), 4.1, front + 0.4);
  if (!large) lounge(local(g, wx, 4.1, 3), 0, 0);
  for (const side of [-1, 1]) box(g, basalt, 0.45, 4.1, 6, wx + side * (wing / 2 - 0.5), -0.44, 3.9);
  const sx = large ? -15.3 : -12.6;
  box(g, basalt, large ? 7.2 : 4.8, 4.54, 9, sx, -0.5, 6);
  sala(g, sx, 6.65, large ? 7.2 : 4.8, 7.6, large);
  for (let i = 0; i < 22; i++)
    box(g, paving, 2.6, (22 - i) * 0.19, 0.38, w / 2 + 1.32, -0.08, 3.2 + i * 0.38);
  // Screen the pool retaining wall with planting and a series of stone courses.
  for (let row = 0; row < 5; row++) {
    box(g, stone, poolW + 0.28, 0.47, 0.09, poolX, 0.24 + row * 0.58, 7.56 + depth / 2);
  }
  for (const side of [-1, 1])
    garden(
      g,
      Array.from({ length: 10 }, (_, i) => [side * (w / 2 + 1.1), -9 + i * 1.16, 0.88]),
    );

  garden(
    g,
    Array.from({ length: 18 }, (_, i) => [((i - 8.5) * w) / 18, 11.36, 0.76 + 0.22 * Math.sin(i)]),
  );
  palms(g, [
    [-w / 2 - 1, 8, 8],
    [w / 2 + 3.4, 5, 7],
    [-w / 2 - 1, -8, 10],
    [w / 2 + 1, -4, 9],
  ]);
}
export function ivory(root: T.Group) {
  // Narrow planted retaining strip between the pool and the cinema villa's stairs.
  const bank = local(root, 12.65, 0, 18, -Math.PI / 2);
  box(bank, basalt, 43, terraceRise + 0.3, 1.9, 0, -0.54, 0);
  box(bank, hedge, 43, 0.24, 1.9, 0, terraceRise - 0.24, 0);
  garden(
    local(bank, 0, terraceRise, 0),
    Array.from({ length: 26 }, (_, i) => [i * 1.65 - 20.625, 0, 0.83]),
  );
  for (const p of ivoryPlots) home(local(root, p.x, p.y - 4.1, p.z, p.yaw), p.n === "10BR");
}
