import { miraHeight, miraPlots } from "./casaMira";
import { chawengHeight, chawengPlots } from "./northHills";
import { ivoryPlots, ivoryHeight } from "./ivory";
import { featured, ariyaID, ariyaHeight } from "./ariya";
import { signatureFeatured, signatureHeight } from "./signature";
import { peninsulaFeatured, peninsulaHeight } from "./peninsula";
import { fiveIslandsPlots, fiveIslandsHeight, samrongPlots, samrongHeight } from "./pairs";

// Developments shown as a whole masterplan, with a numbered button on each
// unit for sale. Each button opens the listing that unit belongs to.
export type MasterPlot = {
  n: string;
  title: string;
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  radius: number;
  rise: number;
  turn: number;
};
export type Masterplan = {
  plots: MasterPlot[];
  centre?: [number, number];
  overviewOffset?: [number, number];
  height: (x: number, z: number, base: number, raw: number) => number;
  note: string;
  // Site rectangle in local metres; omitted, a round lawn is painted.
  footprint?: [number, number];
  // Terrace level in metres when the pin sits up a slope from the real pad.
  base?: number;
};
export const masterplans: Record<string, Masterplan> = {
  casaMira: {
    plots: miraPlots,
    height: miraHeight,
    centre: [9.560931, 100.019387],
    footprint: [71, 90],
    note: "Casa Mira · Illustrative plot numbering. Plots 1–6 offer either Type A (3 beds) or B (4 beds). The plan shows A on 1–3 and B on 4–6 as examples. Plots 7–8 are Type C (2 beds).",
  },

  chawengPair: {
    plots: chawengPlots,
    height: chawengHeight,
    footprint: [44, 32],
    note: "Two neighbouring villas. The 2BR with office is complete. The 3BR is shown from architectural renders. Site layout is approximate.",
  },
  ivory: {
    plots: ivoryPlots,
    height: ivoryHeight,
    centre: [9.5456903, 100.0243916],
    overviewOffset: [7, 17],
    footprint: [84, 86],
    note: "Two homes on the same hillside. Select a villa to explore its terraces and listing. Layout and elevations are approximate.",
  },
  ariya: {
    plots: featured.map(({ n, x, y, z, yaw, a }) => ({
      n,
      title: "Villa " + n + (n === "A8" ? " · Owner resale" : ""),
      id: ariyaID(n),
      x,
      y,
      z,
      yaw,
      radius: a ? 31 : 29,
      rise: a ? 16 : 13,
      turn: a ? 0.25 : -0.32,
    })),
    height: ariyaHeight,
    note: "Illustrative masterplan. A8 is an owner resale.",
  },
  signature: {
    plots: signatureFeatured,
    height: signatureHeight,
    footprint: [172, 312],
    note: "Illustrative masterplan from the developer’s plan. Buttons mark units on the current price list.",
  },
  peninsula: {
    plots: peninsulaFeatured,
    height: peninsulaHeight,
    footprint: [50, 88],
    note: "Illustrative masterplan from the developer’s site plan. Villas 1–3 are sold; buttons mark the six still for sale.",
  },
  fiveIslands: {
    plots: fiveIslandsPlots,
    height: fiveIslandsHeight,
    footprint: [150, 104],
    note: "Five Islands Estate: Baan Sang and Baan Hin above the road, the Phase 2 land for a four-villa estate below it. Illustrative, from the developer’s masterplan; each button opens its listing.",
  },
  samrong: {
    plots: samrongPlots,
    height: samrongHeight,
    footprint: [70, 52],
    // The pin is up the hill; the pool terraces sit just above the sand.
    base: 2.6,
    note: "Two neighbouring villas above Samrong Bay, modelled from a drone photo. Each button opens that villa.",
  },
};
export function masterplan(build?: string) {
  return build && Object.hasOwn(masterplans, build) ? masterplans[build] : undefined;
}
