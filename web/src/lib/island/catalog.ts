// Each entry corresponds to a hand-built exterior in villa.ts. Listing
// coordinates anchor the site. Heading (radians from south toward east)
// and dimensions are visual estimates from the gallery, not survey data.
export const designs = {
  "bangpor-3bed-seaview-infinity-pool-villa": {
    name: "Ang Thong Sunset",
    build: "sunset",
    heading: -2.18,
    span: 23,
    angle: 0.42,
  },
  "plai-laem-boutique-4bed-pool-villas": {
    name: "Plai Laem Boutique",
    build: "boutique",
    heading: 2.85,
    span: 21,
    angle: -0.4,
  },
  "r-samui-chaweng-noi-coral-cove-4bed-seaview-villa": {
    name: "Coral Cove",
    build: "coral",
    heading: 1.99,
    span: 29,
    angle: 0.44,
  },
  "samui-cantilevered-hilltop-infinity-villa": {
    name: "Cantilevered Hilltop",
    build: "cantilever",
    heading: 0.19,
    span: 49,
    angle: -0.41,
    pad: 27,
    target: 4,
    pitch: 0.45,
  },
  "bang-por-hilltop-5bed-seaview-infinity-villa": {
    name: "Bang Por Hilltop",
    build: "ridge",
    heading: -2.97,
    span: 32,
    angle: 0.46,
    pad: 18,
    target: 6,
    pitch: 0.68,
  },
  "bang-por-beachfront-5bed-pool-villas": {
    name: "Bang Por Beachfront",
    build: "beach",
    heading: 3.08,
    span: 36,
    angle: 0.7,
    pad: 20,
    target: 2.7,
    pitch: 0.76,
  },
  "bang-por-beachside-4bed-garden-pool-villas": {
    name: "Bang Por Garden",
    build: "garden",
    heading: 3.08,
    span: 27,
    angle: -0.43,
    pad: 16,
    target: 2.5,
    pitch: 0.66,
  },
  "bophut-hill-4-5bed-thatched-seaview-pool-villas": {
    name: "Bophut · Thatched Villa",
    build: "thatch",
    heading: 2.94,
    span: 26,
    angle: 0.46,
    pad: 16,
    target: 4,
    pitch: 0.58,
  },
  "bophut-hill-4bed-roof-deck-seaview-pool-villas": {
    name: "Bophut · Roof Deck",
    build: "rooftop",
    heading: 2.94,
    span: 31,
    angle: -0.43,
    pad: 18,
    target: 3.6,
    pitch: 0.65,
  },
  "bophut-hill-5bed-gym-seaview-pool-villas": {
    name: "Bophut · Gym Villa",
    build: "fitness",
    heading: 2.94,
    span: 34,
    angle: 0.48,
    pad: 19,
    target: 3.6,
    pitch: 0.64,
  },
  "bophut-hill-6bed-spa-seaview-pool-villas": {
    name: "Bophut · Spa Villa",
    build: "spa",
    heading: 2.94,
    span: 39,
    angle: -0.42,
    pad: 23,
    target: 3.7,
    pitch: 0.63,
  },
} as const;
import { plans, plot } from "./plans";
import { buildings, campus } from "./buildings";
type Design = {
  name: string;
  build: (typeof designs)[keyof typeof designs]["build"] | "plan" | "development";
  heading: number;
  span: number;
  angle: number;
  pad?: number;
  pitch?: number;
  target?: number;
};
export function designFor(id: string): Design | undefined {
  if (Object.hasOwn(designs, id)) return designs[id as keyof typeof designs];
  if (Object.hasOwn(plans, id)) {
    const p = plans[id],
      { totalWidth: w, totalDepth: d, height, left, right } = plot(p);
    return {
      name: "",
      build: "plan",
      heading: p.heading,
      span: Math.max(w * 1.06, d, height * 1.35, 16),
      pad: Math.hypot(w, d) / 2 + 1,
      target: height * 0.43,
      angle: left >= right ? 0.42 : -0.42,
      pitch: 0.62,
    };
  }
  if (Object.hasOwn(buildings, id)) {
    const b = buildings[id],
      [w, d] = campus(b),
      height = b.floors * (b.floors > 14 ? 4 : 3.35);
    return {
      name: "",
      build: "development",
      heading: b.heading,
      span: Math.max(w * 1.08, d, height * 1.1),
      pad: Math.hypot(w, d) / 2 + 1,
      target: height * 0.47,
      angle: 0.34,
      pitch: b.floors > 14 ? 0.34 : 0.78,
    };
  }
}
