import * as T from "three";
import {
  box,
  mesh,
  white,
  coal,
  teak,
  linen,
  stone,
  water,
  paving,
  chair,
  hedge,
  finish,
} from "./architecture";
import { local, room, guard, lounge, boards, pane } from "./fiveIslands";
import { palmPot, grass } from "./estates";
import { palms } from "./astra";
import type { MasterPlot } from "./masterplans";

const rooftop = "bophut-3-4bed-rooftop-pool-villas",
  single = "bophut-2bed-single-storey-pool-villa";
export const miraDesign = {
  name: "",
  build: "casaMira",
  heading: 3.02,
  span: 94,
  pad: 57,
  angle: 0,
  pitch: 4,
  target: 2,
} as const;
// Rectified from brochure p.3. The two larger corner plots start the opposing rows.
// Plot numbers within rows and the mix of A/B are illustrative.
const widths = [20.58, 18.93, 18.93];
export const miraPlots = Array.from({ length: 8 }, (_, i) => {
  const c = i >= 6,
    upper = i < 3,
    col = i % 3;
  const type = c ? "C" : upper ? "A" : "B";
  return {
    n: String(i + 1),
    title: "Plot " + (i + 1) + " · Type " + type + (c ? "" : " example"),
    id: c ? single : rooftop,
    x: c ? -22 + (i - 6) * 14.5 : -29.22 + widths.slice(0, col).reduce((a, b) => a + b, 0) + widths[col] / 2,
    z: c ? 28.6 : upper ? -29.05 : -10.35,
    y: c ? 1.25 : 2.9,
    yaw: upper ? -Math.PI / 2 : Math.PI / 2,
    radius: c ? 18 : 20,
    rise: c ? 15 : 17,
    turn: c ? -0.39 : -0.24,
    type,
  };
}) satisfies (MasterPlot & { type: string })[];
export function miraHeight(x: number, z: number, base: number, raw: number) {
  const c = Math.cos(miraDesign.heading),
    s = Math.sin(miraDesign.heading);
  return T.MathUtils.lerp(
    base - 0.23,
    raw,
    T.MathUtils.smoothstep(Math.max(Math.abs(x * c - z * s) - 36, Math.abs(x * s + z * c) - 45), 0, 15),
  );
}
const slate = finish("#454550"),
  cream = finish("#f0e4d1");
function roofVilla(g: T.Group, b: boolean) {
  const skin = b ? stone : white;
  box(g, paving, 15, 0.23, 10, 0, -0.23, -0.5);
  box(g, white, 11, 3.15, 3.6, 1.9, 0, -5.8);
  room(local(g, 1.9, 0, 1.7), 10.8, 3.15, 5.8, "living", white);
  box(g, teak, 3, 0.9, 0.9, 5, 0, -1.4);
  box(g, linen, 3.2, 0.09, 1, 5, 0.9, -1.4);
  box(g, white, 15, 0.33, 10, 0, 3.15, -2);
  // Parking from the outer street, behind the shaded terrace.
  box(g, paving, 6, 0.2, 5.65, -6.23, -0.19, -5.64);
  for (const z of [-8.24, -5.6, -2.93]) box(g, linen, 5, 0.02, 0.07, -6.56, 0.015, z);
  box(g, teak, 1.21, 2.6, 0.14, -1.86, 0, -7.84);
  box(g, coal, 0.07, 0.92, 0.11, -1.48, 0.8, -7.95);
  box(g, white, 3.6, 0.18, 1.38, -1.57, 2.6, -8.14);
  for (let i = 0; i < 6; i++) box(g, stone, 1.26, 0.15, 0.38, -3.29 + i * 0.02, -0.1, -8.42 + i * 0.48);

  box(g, teak, 3, 3.15, 0.2, -5.25, 0, 1.5);
  if (b) room(local(g, -5.42, 0, -2.55, Math.PI), 3.8, 3.15, 4, "sleep", white);
  const width = b ? 9.9 : 9;
  water(g, 2.5, 5.64, width, b ? 3.5 : 3.33, -0.09, stone);
  box(g, boards, 4.7, 0.24, 5.1, -5.07, -0.22, 4.08);
  lounge(local(g, -5.1, 0.02, 3), 0, 0);
  box(g, teak, 0.22, 3.15, 0.22, -7.24, 0, 6.44);
  box(g, coal, 0.05, 2.12, 0.06, -6.96, 0, 5.86);
  box(g, coal, 0.42, 0.05, 0.06, -6.77, 2.08, 5.86);
  box(g, coal, 0.24, 0.055, 0.24, -6.55, 2.03, 5.86);
  box(g, white, 5, 0.27, 4.2, -5, 3.15, 4.6);
  box(g, b ? white : teak, 0.33, 3.15, 4, -7.3, 0, 4.56);
  for (const x of [-4.1, -3.08]) chair(g, x, 5.84);
  const up = local(g, 0, 3.48, 0);
  room(local(up, -3.82, 0, 0.98), 6.8, 3.14, 7.6, "sleep", white);
  room(local(up, 3.42, 0, 0.98), 7.6, 3.14, 4.1, "sleep", skin);
  room(local(up, 3.42, 0, -6.85, Math.PI), 7.6, 3.14, 3.73, "sleep", white);
  box(up, coal, 0.88, 1.84, 0.06, -5.82, 0.71, 1.22);
  box(up, pane, 0.78, 1.74, 0.04, -5.82, 0.76, 1.26);
  box(up, white, 3.1, 3.13, 0.18, -5.24, 0, 1.11);
  guard(local(up, 3.48, 0, 0), 7.84, 2.95);
  box(up, slate, 8.46, 0.16, 2.58, 3.48, 3.18, 2.12).rotation.x = 0.07;
  for (const x of [-0.33, 7.26]) box(up, coal, 0.07, 3.2, 0.07, x, 0, 2.89);
  box(up, slate, 8.65, 0.22, 9.47, -3.81, 3.28, -2.71).rotation.z = 0.045;
  const roof = local(up, 3.64, 3.4, 0);
  box(roof, white, 7.45, 0.27, 8.19, 0, -0.27, -2.97);
  const depth = b ? 5.8 : 3.1;
  box(roof, boards, 7.4, 0.06, depth, 0, 0, 1 - depth / 2);
  guard(roof, 7.45, 1.06);
  for (const s of [-1, 1]) guard(local(roof, s * 3.68, 0, 1 - depth / 2, Math.PI / 2), depth, 0);
  box(roof, white, 3.4, 2.48, 2.34, -1.9, 0, -5.79);
  box(roof, coal, 0.94, 2.13, 0.06, -1.27, 0, -4.6);
  for (const x of [-0.4, 1.04]) chair(roof, x, -0.44, 0.06);
  if (b) {
    box(roof, teak, 3.4, 0.95, 0.88, 1.64, 0, -4.11);
    box(roof, white, 3.52, 0.12, 0.97, 1.64, 0.95, -4.11);
    box(roof, coal, 1, 0.08, 0.58, 2.4, 1.07, -4.1);
  }
  palmPot(roof, 2.94, 0.05, 0.22, 0.8);
}
function courtyard(g: T.Group) {
  // Leave a cut-out for the sunken living room.
  box(g, cream, 21.5, 0.24, 7.2, 0, -0.24, 2.75);
  box(g, cream, 5.05, 0.24, 5.5, -8.225, -0.24, -3.6);
  box(g, cream, 11.75, 0.24, 5.5, 4.875, -0.24, -3.6);
  box(g, cream, 4.7, 0.14, 5.5, -3.35, -0.24, -3.6);
  // Recessed conversation area and open kitchen along the pool.
  const hall = local(g, -1, 0, -0.42);
  box(hall, teak, 10, 3.18, 0.15, 0, 0, -5.64);
  box(hall, white, 10.8, 0.28, 7.55, 0, 3.18, -2.36);
  box(hall, boards, 10.7, 0.09, 7.49, 0, 3.09, -2.36);
  box(hall, white, 4.2, 0.87, 0.92, 2.44, 0, -2.12);
  const pit = local(hall, -2.35, -0.1, -3.54);
  lounge(pit, 0, 0);

  box(hall, coal, 2.32, 1.31, 0.1, -2.23, 0.96, -5.51);
  box(hall, boards, 4.02, 0.94, 0.81, 2.5, 0, -5.12);
  box(hall, linen, 4.1, 0.07, 0.9, 2.5, 0.94, -5.12);
  for (const x of [1.24, 2.47, 3.7]) {
    box(hall, teak, 0.4, 0.64, 0.4, x, 0, -1.4);
    box(hall, boards, 0.5, 0.09, 0.5, x, 0.64, -1.4);
  }
  for (const x of [-3.5, -2.66, -1.96]) {
    const h = 1.89 + Math.cos(x * 4) * 0.21;
    box(hall, coal, 0.026, 3.12 - h, 0.026, x, h, -2.43);
    mesh(hall, new T.CylinderGeometry(0.12, 0.36, 0.43, 16), boards, x, h, -2.43);
  }
  palmPot(hall, 4.32, 0, -3.43);

  for (const x of [-4.9, -4.24, 4.24, 4.9]) {
    box(hall, pane, 0.65, 3, 0.05, x, 0, 0);
    box(hall, coal, 0.05, 3.1, 0.08, x, 0, 0.03);
  }
  for (const x of [-8.2, 6.26]) {
    room(local(g, x, 0, 1.52), 4.54, 3.16, 7.55, "sleep", cream);
    box(g, white, 4.7, 0.3, 8.81, x, 3.16, -1.96);
  }
  box(g, white, 2.11, 3.16, 5.9, 9.5, 0, -3.1);
  box(g, paving, 3.8, 0.15, 5.7, 9.46, -0.15, 3.98);
  box(g, white, 4, 0.28, 6.8, 9.4, 3.16, 3.47);
  for (const x of [7.61, 11.15]) box(g, teak, 0.19, 3.16, 0.19, x, 0, 6.57);
  water(g, -1, 3.47, 8.3, 3.94, -0.09, cream);
  for (const x of [4.2, 5.43, 6.66]) chair(g, x, 3.88);
  // Round-headed daybed alcove facing down the length of the water.
  const arch = local(g, -10.29, 0, 3.96, Math.PI / 2);
  box(arch, cream, 4.6, 3.5, 0.3, 0, 0, -0.66);
  const face = new T.Shape();
  face.moveTo(-2.3, 0);
  face.lineTo(-1.62, 0);
  face.lineTo(-1.62, 1.38);
  face.absarc(0, 1.38, 1.62, Math.PI, 0, true);
  face.lineTo(1.62, 0);
  face.lineTo(2.3, 0);
  face.lineTo(2.3, 3.5);
  face.lineTo(-2.3, 3.5);
  face.closePath();
  mesh(arch, new T.ExtrudeGeometry(face, { depth: 0.88, bevelEnabled: false }), white, 0, 0, -0.54);
  box(arch, teak, 0.03, 0.47, 0.03, 0, 2.54, -0.12);
  mesh(arch, new T.CylinderGeometry(0.11, 0.26, 0.32, 18), boards, 0, 2.48, -0.12);
  for (const x of [-0.42, 0.32]) mesh(arch, new T.CylinderGeometry(0.29, 0.22, 0.4, 18), cream, x, 0.2, 1.56);
  box(arch, linen, 3.22, 0.46, 1.5, 0, 0, 0.27);
  for (const s of [-1, 1]) box(arch, boards, 0.88, 0.3, 0.58, s * 0.78, 0.46, -0.12);
  palmPot(g, -6.72, 0, 4.92);
  box(g, white, 18, 1.8, 0.19, -2, 0, 6.96);
  box(g, hedge, 16, 1.36, 0.66, -1, 0, 6.55);
}
export function casaMira(root: T.Group) {
  box(root, grass, 59, 0.085, 79, 0, -0.21, 0.55);
  for (const z of [-41.05, 1.65, 42.6]) box(root, stone, 65, 0.19, 5.3, -3, -0.21, z);
  box(root, stone, 5.4, 0.195, 80, -32, -0.21, 0.6);
  for (const [i, p] of miraPlots.entries()) {
    const g = local(root, p.x, 0, p.z, p.yaw);
    const c = p.type === "C",
      half = c ? 7.25 : widths[i % 3] / 2;
    box(g, white, c ? 23.16 : 18.66, 1.59, 0.13, 0, -0.12, -half + 0.07);
    box(g, white, 0.14, 1.56, half * 2, c ? 11.5 : 9.24, -0.12, 0);
    if (c) {
      // The two carports face the lower access lane on the brochure plan.
      const home = local(g, 0, 0, 0);
      home.scale.x = -1;
      courtyard(home);
      box(g, paving, 1.5, 0.17, 3.35, -10.84, -0.16, 4.52);
      box(g, white, 0.18, 1.77, 9.85, -11.43, -0.12, -2.28);
      for (let j = 0; j < 22; j++) box(g, teak, 0.09, 1.43, 0.09, -11.41, 0, 2.73 + j * 0.19);
    } else roofVilla(g, p.type === "B");
    if (!c)
      palms(g, [
        [8.12, -half + 1.3, 5],
        [8.1, half - 0.57, 4],
      ]);
  }
  for (let i = 0; i < 9; i++)
    palms(root, [
      [-26 + i * 6, 12, 4 + (i % 3)],
      [16 + 1.6 * i, 19 + (i % 3) * 8, 5],
    ]);
}
