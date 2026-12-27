import type { Masterplan } from "./masterplans";
import { MathUtils } from "three";
// Listing snapshot f817d398, 22 December 2026. Only numbered inventory from
// the listing copy is selectable on the map. Never infer availability from plan colours.
export const projects = [
  {
    id: "chalong-bay-5bed-two-storey-pool-villas",
    key: "chalongBay",
    name: "Chalong Bay",
    centre: [7.837383, 98.3586458],
    available: [2, 3, 4, 5, 6, 7, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
    note: "The supplied plan numbers 01–23. Villa 24 is unplaced.",
    origin: [500, 320],
    scale: 0.22,
    size: [226, 150],
    heading: 0,
  },
  {
    id: "cherngtalay-3-4bed-single-storey-pool-villas",
    key: "cherngtalay",
    name: "Cherngtalay",
    centre: [8.0197933, 98.3193896],
    available: [2, 3, 4, 6, 7, 8, 9, 12, 13, 14, 15, 16, 18, 19, 20],
    note: "Courtyard layouts vary by plot.",
    origin: [405, 215],
    scale: 0.235,
    size: [193, 110],
    heading: 0,
  },
  {
    id: "ko-kaeo-3-4bed-single-storey-pool-villas",
    key: "koKaeo",
    name: "Ko Kaeo",
    centre: [7.9568345, 98.3702262],
    available: [15, 27],
    note: "Phase one only. Phase two awaits a revised plan.",
    origin: [320, 219],
    scale: 0.35,
    size: [235, 160],
    heading: 0,
  },
  {
    id: "mai-khao-3-4bed-single-storey-pool-villas",
    key: "maiKhao",
    name: "Mai Khao",
    centre: [8.1283845, 98.309998],
    available: [1, 8, 11, 12],
    note: "Type A shown for 11 and 12 pending the A3 plan.",
    origin: [544, 215],
    scale: 0.345,
    size: [360, 155],
    heading: 0.49,
  },
] as const;
export type Point = [number, number];
type Lot = { n: number; outline: Point[]; face: number; mirror: number; rect: number[] };
export type Road = [number, ...Point[]];
// Trace in source pixels, clockwise from the top left. face is the
// driveway direction in quarter turns from south. Rectangles fit inside
// irregular parcels and define the buildable portion, not surveyed setbacks.
export function trace(i: number) {
  const lots: Lot[] = [],
    roads: Road[] = [],
    parks: Point[][] = [];
  let club: Point = [0, 0];
  function lot(
    n: number,
    face: number,
    x: number,
    z: number,
    r: number,
    b: number,
    mirror = 1,
    outline?: Point[],
  ) {
    lots.push({
      n,
      face,
      rect: [x, z, r, b],
      mirror,
      outline: outline || [
        [x, z],
        [r, z],
        [r, b],
        [x, b],
      ],
    });
  }
  if (i === 0) {
    roads.push(
      [36, [47, 169], [812, 169]],
      [38, [238, 655], [238, 169]],
      [33, [550, 169], [550, 438]],
      [19, [796, 213], [850, 201], [831, 169], [802, 169]],
    );
    const xs = [34, 151, 234, 324, 417, 492, 570, 650, 723, 786];
    for (let j = 0; j < 9; j++) {
      const x = xs[j],
        r = xs[j + 1];
      lot(20 - j, 0, j === 0 ? 77 : j === 3 ? 347 : x, 11, r, 149, [0, 3, 8].includes(j) ? -1 : 1, [
        [j === 0 ? 75 : j === 3 ? 306 : j === 2 ? 234 : x, 11],
        [j === 2 ? 306 : j === 8 ? 775 : r, 11],
        [j === 2 ? 341 : j === 8 ? 838 : r, 149],
        [j === 3 ? 341 : x, 149],
      ]);
    }
    const rows = [191, 270, 347, 423, 501, 577];
    for (let j = 0; j < 5; j++) {
      let a = rows[j],
        b = rows[j + 1];
      lot(
        5 - j,
        3,
        260,
        a,
        396,
        b,
        1,
        j === 2
          ? [
              [260, a],
              [396, a],
              [405, b],
              [260, b],
            ]
          : j === 3
            ? [
                [260, a],
                [405, a],
                [418, 486],
                [413, b],
                [260, b],
              ]
            : j === 4
              ? [
                  [260, a],
                  [413, a],
                  [367, 638],
                  [260, 638],
                ]
              : undefined,
      );
      if (j < 3)
        lot(
          6 + j,
          1,
          396,
          a,
          531,
          b,
          -1,
          j === 2
            ? [
                [396, a],
                [531, a],
                [531, 448],
                [418, 486],
                [405, 423],
              ]
            : undefined,
        );
    }
    lot(9, 3, 570, 330, 664, 406, 1, [
      [570, 330],
      [701, 330],
      [664, 407],
      [570, 437],
    ]);
    lot(10, 2, 570, 191, 647, 330, 1);
    lot(11, 2, 647, 191, 711, 330, -1, [
      [647, 191],
      [761, 191],
      [701, 330],
      [647, 330],
    ]);
    lot(21, 1, 83, 190, 216, 251, -1, [
      [28, 190],
      [216, 190],
      [216, 316],
      [13, 230],
    ]);
    lot(22, 2, 154, 394, 216, 537, -1, [
      [194, 307],
      [216, 316],
      [216, 537],
      [122, 537],
    ]);
    lot(23, 1, 120, 537, 216, 619, -1, [
      [122, 537],
      [216, 537],
      [216, 632],
      [89, 620],
    ]);
    parks.push([
      [701, 330],
      [761, 193],
      [867, 232],
      [964, 254],
      [986, 409],
      [680, 439],
      [664, 407],
    ]);
    club = [766, 369];
  } else if (i === 1) {
    roads.push(
      [24, [134, 107], [416, 107], [670, 118], [674, 402]],
      [25, [234, 107], [235, 315]],
      [26, [474, 109], [480, 345]],
      [33, [675, 412], [538, 391], [443, 376], [405, 393], [392, 443]],
    );
    lot(1, 0, 45, 10, 134, 124, -1, [
      [17, 10],
      [134, 10],
      [134, 124],
      [45, 124],
    ]);
    const edge = [134, 244, 356, 466, 574, 686];
    for (let j = 0; j < 5; j++) {
      const x = edge[j],
        r = edge[j + 1],
        a = [10, 10, 10, 17, 24, 32],
        b = [94, 94, 94, 98, 102, 105];
      lot(j + 2, 0, x, a[j + 1], r, b[j], 1, [
        [x, a[j]],
        [r, a[j + 1]],
        [r, b[j + 1]],
        [x, b[j]],
      ]);
    }
    lot(7, 3, 687, 118, 753, 239, 1, [
      [686, 32],
      [754, 113],
      [777, 239],
      [687, 239],
    ]);
    lot(8, 3, 687, 239, 779, 340);
    lot(9, 3, 687, 340, 773, 436, 1, [
      [687, 340],
      [779, 340],
      [776, 442],
      [702, 437],
      [687, 414],
    ]);
    lot(10, 1, 580, 250, 658, 377, -1);
    lot(11, 1, 580, 137, 658, 250, -1);
    lot(12, 3, 250, 122, 376, 218);
    lot(13, 3, 250, 218, 376, 306, -1);
    const edges = [124, 192, 258, 324];
    for (let j = 0; j < 3; j++)
      lot(j + 14, 1, 67 + j * 15, edges[j], 221, edges[j + 1], -1, [
        [45 + j * 17, edges[j]],
        [221, edges[j]],
        [221, edges[j + 1]],
        [62 + j * 17, edges[j + 1]],
      ]);
    lot(17, 3, 489, 135, 580, 240);
    lot(18, 3, 495, 240, 580, 350, -1);
    lot(19, 1, 376, 123, 460, 242, -1);
    lot(20, 1, 376, 242, 463, 347);
    parks.push([
      [220, 324],
      [376, 306],
      [386, 374],
      [232, 377],
    ]);
    club = [300, 347];
  } else if (i === 2) {
    roads.push(
      [30, [9, 145], [81, 112], [558, 112], [558, 355]],
      [25, [257, 112], [257, 305]],
      [24, [409, 112], [409, 415]],
      [22, [558, 112], [558, 16]],
      [19, [558, 220], [636, 220]],
    );
    lot(1, 2, 68, 130, 125, 184, 1, [
      [68, 130],
      [125, 130],
      [125, 210],
      [85, 185],
      [68, 185],
    ]);
    lot(2, 2, 125, 130, 181, 206, -1, [
      [125, 130],
      [181, 130],
      [181, 248],
      [125, 210],
    ]);
    for (const [start, x, r, face, ys, end] of [
      [3, 181, 244, 1, [130, 173, 215, 248], 294],
      [6, 270, 333, 3, [130, 186, 230, 272, 311], 352],
      [10, 333, 396, 1, [130, 186, 230, 272, 315, 360], 402],
      [15, 422, 485, 3, [130, 186, 244, 301, 358, 408], 440],
      [20, 485, 546, 1, [130, 186, 244, 301, 367], 407],
      [24, 574, 636, 3, [230, 272, 312], 356],
      [26, 574, 636, 3, [18, 64, 106, 166, 209], 0],
    ] as [number, number, number, number, number[], number][]) {
      for (let j = 0; j < ys.length - 1; j++) {
        const n = start === 26 ? 29 - j : start === 15 ? 19 - j : start === 24 ? 25 - j : start + j,
          a = ys[j],
          b = ys[j + 1];
        lot(
          n,
          face,
          x,
          a,
          r,
          b,
          j % 2 ? 1 : -1,
          j === ys.length - 2 && end
            ? [
                [x, a],
                [r, a],
                [r, x < 400 ? end : b],
                [x, x < 400 ? b : end],
              ]
            : undefined,
        );
      }
    }
    parks.push([
      [93, 23],
      [181, 23],
      [181, 95],
      [94, 95],
    ]);
    club = [138, 60];
  } else {
    roads.push(
      [22, [70, 252], [1034, 252]],
      [24, [490, 254], [490, 435]],
      [22, [729, 252], [729, 133]],
      [15, [54, 350], [79, 117]],
      [31, [0, 432], [1070, 432]],
    );
    for (const [x, n, count] of [
      [64, 1, 7],
      [511, 8, 9],
    ]) {
      for (let j = 0; j < count; j++) {
        const a = x + 57.7 * j,
          b = a + 57.7;
        lot(
          n + j,
          2,
          a,
          265,
          b - (n + j === 16 ? 4 : 0),
          353,
          1,
          n + j === 1
            ? [
                [64, 265],
                [b, 265],
                [b, 353],
                [47, 353],
              ]
            : n + j === 16
              ? [
                  [a, 265],
                  [1036, 265],
                  [1028, 353],
                  [a, 353],
                ]
              : undefined,
        );
      }
    }
    for (let j = 0; j < 5; j++) {
      let x = 742 + j * 58,
        r = j === 4 ? 1044 : x + 58;
      lot(21 - j, 0, x, 114 + 12 * j, Math.min(1036, r), 240, 1, [
        [x, 102 + 12 * j],
        [r, 114 + 12 * j],
        [Math.min(1036, r), 240],
        [x, 240],
      ]);
    }
    lot(22, 0, 686, 23, 730, 137, 1, [
      [686, 23],
      [745, 20],
      [731, 101],
      [742, 102],
      [742, 139],
      [667, 139],
    ]);
    lot(23, 0, 659, 140, 717, 240);
    lot(24, 0, 600, 138, 659, 240, 1, [
      [600, 107],
      [627, 115],
      [659, 136],
      [659, 240],
      [600, 240],
    ]);
    lot(25, 0, 543, 107, 600, 240, 1, [
      [543, 96],
      [600, 107],
      [600, 240],
      [543, 240],
    ]);
    lot(26, 0, 81, 201, 219, 240, 1, [
      [81, 174],
      [219, 200],
      [219, 240],
      [68, 240],
    ]);
    parks.push(
      [
        [438, 240],
        [522, 90],
        [543, 96],
        [543, 240],
      ],
      [
        [219, 200],
        [438, 240],
        [219, 240],
      ],
    );
    club = [507, 202];
  }
  const {
    scale,
    origin: [cx, cz],
  } = projects[i];
  const xy = ([x, z]: Point): Point => [(x - cx) * scale, (z - cz) * scale];
  return {
    roads,
    parks,
    club,
    xy,
    lots: lots
      .sort((a, b) => a.n - b.n)
      .map((l) => {
        const [x, z, r, b] = l.rect,
          [u, v] = xy([(x + r) / 2, (z + b) / 2]);
        const [w, d] = l.face % 2 ? [b - z, r - x] : [r - x, b - z];
        return { ...l, x: u, z: v, yaw: (l.face * Math.PI) / 2, w: w * scale, d: d * scale };
      }),
  };
}
export const sites = projects.map((p, i) => {
  const {
      size: [w, d],
      heading: h,
    } = p,
    c = Math.cos(h),
    s = Math.sin(h);
  const layout = trace(i);
  const plots = layout.lots
    .filter((l) => p.available.some((n) => n === l.n))
    .map((l) => ({
      n: String(l.n).padStart(2, "0"),
      title: p.name + " · Villa " + l.n,
      id: p.id,
      x: l.x,
      y: i === 0 ? 3 : 1.6,
      z: l.z,
      yaw: l.yaw,
      radius: l.d * 0.74,
      rise: Math.max(l.w, l.d) * 1.12,
      turn: 0.31 * l.mirror,
    }));
  const plan: Masterplan = {
    plots,
    centre: [...p.centre],
    footprint: [w, d],
    note: p.note + " Models, positions and layouts are illustrative.",
    height: (x, z, base, raw) =>
      MathUtils.lerp(
        base - 0.21,
        raw,
        MathUtils.smoothstep(
          Math.max(Math.abs(x * c - z * s) - w / 2, Math.abs(x * s + z * c) - d / 2),
          0,
          15,
        ),
      ),
  };
  return { ...layout, plan };
});
export const phuketPlans = Object.fromEntries(projects.map((p, i) => [p.key, sites[i].plan]));
export const phuketDesigns = Object.fromEntries(
  projects.map(({ key: build, id, heading, size: [w, d] }) => [
    id,
    {
      name: "",
      build,
      heading,
      angle: 0,
      span: Math.max(w, d) * 0.98,
      pitch: 7,
      target: 1,
      pad: Math.hypot(w, d) / 2 + 2,
    },
  ]),
) as Record<
  (typeof projects)[number]["id"],
  {
    name: string;
    build: (typeof projects)[number]["key"];
    heading: number;
    angle: number;
    span: number;
    pitch: number;
    target: number;
    pad: number;
  }
>;
export function isPhuket(plan?: Masterplan): boolean {
  return !!plan && Object.values(phuketPlans).includes(plan);
}
