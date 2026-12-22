import { chawengHeading } from "./northHills";
import { PENINSULA_HEADING } from "./peninsula";
import { FIVE_ISLANDS_HEADING, SAMRONG_HEADING } from "./pairs";
// Each entry corresponds to a hand-built exterior in villa.ts. Listing
// coordinates anchor the site. Heading (radians from south toward east)
// and dimensions are visual estimates from the gallery, not survey data.
const headland = {
  name: "",
  build: "headland",
  heading: 1.85,
  span: 42,
  pad: 23,
  angle: 0.32,
  pitch: 0.78,
  target: 8.5,
} as const;
const ariya = {
  name: "",
  build: "ariya",
  heading: 0,
  span: 390,
  angle: 0,
  pitch: 8,
  target: 2,
  pad: 222,
} as const;
const signature = {
  name: "",
  build: "signature",
  heading: 0,
  span: 330,
  angle: 0,
  pitch: 8,
  target: 2,
  pad: 182,
} as const;
const fiveIslands = {
  name: "",
  build: "fiveIslands",
  heading: FIVE_ISLANDS_HEADING,
  span: 150,
  angle: 0,
  pitch: 8,
  target: 2,
  pad: 75,
} as const;
const samrong = {
  name: "",
  build: "samrong",
  heading: SAMRONG_HEADING,
  span: 86,
  angle: 0,
  pitch: 8,
  target: 3,
  pad: 43,
} as const;
const peninsula = {
  name: "",
  build: "peninsula",
  heading: PENINSULA_HEADING,
  span: 108,
  angle: 0,
  pitch: 8,
  target: 2,
  pad: 54,
} as const;
const stk = {
  name: "",
  build: "wraparound",
  // Pool faces Chaweng Bay, approximately 20° east of north (+Z is south).
  heading: (160 * Math.PI) / 180,
  span: 28,
  pad: 17,
  target: 6.7,
  angle: 0.11,
  pitch: 0.32,
} as const;
const ivoryEstate = {
  name: "",
  build: "ivory",
  heading: 3.02,
  span: 86,
  pad: 57,
  pitch: 1.3,
  angle: -1.08,
  target: 7,
} as const;
const chawengDuo = {
  name: "",
  build: "chawengPair",
  heading: chawengHeading,
  span: 53,
  angle: 0,
  pitch: 1.18,
  pad: 27,
  target: 4,
} as const;
export const designs = {
  "chaweng-hills-2bed-office-seaview-pool-villa": chawengDuo,
  "chaweng-hills-3bed-offplan-seaview-pool-villa": chawengDuo,
  "bang-por-4bed-seaview-infinity-pool-villa-new-build": {
    name: "",
    build: "porNew",
    heading: -2.96,
    span: 32,
    pad: 21,
    target: 4.7,
    angle: 0.22,
    pitch: 0.32,
  },
  "bang-por-3bed-office-gym-seaview-pool-villa": {
    name: "",
    build: "porOffice",
    heading: -2.96,
    span: 32,
    pad: 21,
    target: 4.6,
    angle: -0.27,
    pitch: 0.38,
  },
  "bang-por-4bed-seaview-infinity-pool-villa": {
    name: "",
    build: "porGarden",
    heading: -2.96,
    span: 35,
    pad: 23,
    target: 4.6,
    angle: -0.35,
    pitch: 0.36,
  },
  "white-house-bophut": {
    name: "",
    build: "whiteHouse",
    heading: 3.02,
    span: 38,
    pad: 25,
    target: 4.4,
    angle: -0.55,
    pitch: 0.45,
  },
  "bophut-hills-5bed-cinema-seaview-villa": {
    name: "",
    build: "cinemaHouse",
    heading: 3.02,
    span: 27,
    pad: 19,
    target: 6.1,
    angle: 0.12,
    pitch: 0.28,
  },
  "bophut-three-level-ten-suite-estate": ivoryEstate,
  "bophut-panoramic-cinema-resort-pool-villa": ivoryEstate,
  "villa-beryl-thong-krut-seaview-pool-villa": {
    name: "",
    build: "beryl",
    heading: -0.18,
    span: 38,
    pad: 25,
    pitch: 0.34,
    angle: -0.51,
    target: 6.4,
  },
  "thong-krut-estate": {
    name: "",
    build: "azul",
    heading: -0.18,
    span: 34,
    pad: 23,
    angle: -0.17,
    pitch: 0.36,
    target: 5,
  },
  "chaweng-noi-hilltop-cinema-games-villa-sale": stk,
  "r-samui-chaweng-noi-cinema-games-villa": stk,
  "choeng-mon-7bed-seaview-pool-villa": {
    name: "",
    build: "california",
    heading: 2.34,
    span: 37,
    pad: 25,
    target: 7.5,
    angle: -0.26,
    pitch: 0.32,
  },
  "plai-laem-beachside-seaview-2-3bed-pool-villas": peninsula,
  "five-islands-hillside-villa-samui": fiveIslands,
  "five-islands-stone-pavilion-villa-samui": fiveIslands,
  "five-islands-seaview-hillside-land-4villa-estate": fiveIslands,
  "plai-laem-beachfront-cinema-swimup-villa": samrong,
  "plai-laem-seaview-16m-pool-villa": samrong,
  "bophut-hillside-two-bed-garden-loft": signature,
  "bophut-hillside-seaview-villa-collection": signature,
  "chaweng-noi-4bed-sunrise-seaview-infinity-villa": {
    name: "",
    build: "sunrise",
    heading: Math.PI / 2,
    span: 27,
    pad: 16,
    angle: 0.46,
    pitch: 0.43,
    target: 5.9,
  },
  "bangpor-3bed-seaview-pool-villa-type-a": ariya,
  "bangpor-3bed-seaview-pool-villa-type-b": ariya,
  "maenam-beachside-pool-villa-collection": {
    name: "",
    build: "noma",
    heading: -0.15,
    span: 114,
    pad: 72,
    angle: 0,
    pitch: 6,
    target: 2,
  },
  "bang-por-hillside-custom-seaview-estate-villas": {
    name: "",
    build: "wayoo",
    heading: -2.96,
    span: 49,
    pad: 26,
    angle: -0.52,
    pitch: 0.42,
    target: 5.1,
  },
  "taling-ngam-ridge-saddle-development-land": {
    name: "",
    build: "fahsai",
    heading: Math.PI,
    span: 182,
    pad: 87,
    angle: -0.24,
    pitch: 1.43,
    target: 2,
  },
  "nusa-penida-kelingking-clifftop-resort-leasehold-lots": {
    name: "",
    build: "kelingking",
    heading: 0.57,
    span: 412,
    pad: 214,
    angle: -0.74,
    pitch: 1.37,
    target: 1,
  },
  "r-samui-headland-sunken-sala-bophut": headland,
  "headland-sunken-sala-villa-samui": headland,
  "r-samui-a49-glasshouse": {
    name: "",
    build: "glasshouse",
    heading: 1.9,
    span: 39,
    pad: 21,
    angle: 0.31,
    pitch: 0.53,
    target: 8.5,
  },
  "bang-rak-4bed-designer-pool-villa-large-garden": {
    name: "",
    build: "bangRak",
    heading: -2.72,
    span: 34,
    pad: 31.5,
    angle: -0.29,
    pitch: 0.45,
    target: 3.45,
  },
  "r-lombok-circular": {
    name: "",
    build: "courtyard",
    heading: 0.12,
    span: 34,
    pad: 21,
    target: 2.5,
    pitch: 0.67,
    angle: 0.17,
  },
  "r-lombok-circles": {
    name: "",
    build: "circles",
    heading: 0.1,
    span: 30,
    pad: 21,
    target: 6.6,
    pitch: 0.61,
    angle: 0.72,
  },
  "r-lombok-arched": {
    name: "",
    build: "arched",
    heading: 0.17,
    span: 31,
    pad: 20,
    target: 2.2,
    pitch: 0.42,
    angle: 0.32,
  },
  "r-lombok-twinwing": {
    name: "",
    build: "twinwing",
    heading: 0.1,
    span: 48,
    pad: 28,
    target: 4.3,
    pitch: 0.39,
    angle: -0.32,
  },
  "r-samui-plai-laem-12br-beachfront-estate": {
    name: "",
    build: "kerem",
    heading: -0.93,
    span: 36,
    pad: 26,
    target: 8.1,
    pitch: 0.29,
    angle: 0.09,
  },
  "r-samui-plai-laem-beachfront-pool-villa": {
    name: "",
    build: "beachfront",
    heading: -0.93,
    span: 17,
    pad: 13,
    target: 3.1,
    pitch: 0.46,
    angle: 0.28,
  },
  "r-samui-plai-laem-seaview-terrace-villa": {
    name: "",
    build: "seaview",
    heading: -0.93,
    span: 17,
    pad: 13,
    target: 4.2,
    pitch: 0.45,
    angle: -0.28,
  },
  "thong-krut-8bed-panoramic-seaview-estate-villa": {
    name: "",
    build: "cactusVilla",
    heading: -0.18,
    angle: 0.3,
    pitch: 0.36,
    span: 76,
    target: 5,
    pad: 52,
  },
  "laem-sor-eco-beachside-pool-villas": {
    name: "",
    build: "ecohome",
    heading: 1.05,
    angle: 0.55,
    pitch: 0.95,
    span: 120,
    target: 2,
    pad: 72,
  },
  "villa-boomerang-bophut": {
    name: "",
    build: "boomerang",
    heading: 3.81,
    angle: 0.42,
    pitch: 0.36,
    span: 40,
    target: 6,
    pad: 26,
  },
  "chaweng-hills-double-infinity-mansion": {
    name: "",
    build: "mansion",
    heading: 1.59,
    angle: 0.36,
    pitch: 0.26,
    span: 30.5,
    target: 5.6,
    pad: 24,
  },
  // Same villa as the sale listing above, offered as a stay.
  "r-samui-chaweng-hills-6bed-twinpool-seaview-villa": {
    name: "",
    build: "mansion",
    heading: 1.59,
    angle: 0.36,
    pitch: 0.26,
    span: 30.5,
    target: 5.6,
    pad: 24,
  },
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
    target: 5.3,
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
import { estates } from "./stays";
import { plans, plot, estateLayout } from "./plans";
import { buildings, campus } from "./buildings";
type Design = {
  name: string;
  build: (typeof designs)[keyof typeof designs]["build"] | "plan" | "estate" | "development";
  heading: number;
  span: number;
  angle: number;
  pad?: number;
  pitch?: number;
  target?: number;
};
export function designFor(id: string): Design | undefined {
  if (Object.hasOwn(designs, id)) return designs[id as keyof typeof designs];
  if (Object.hasOwn(estates, id)) {
    const rows = estates[id];
    const { width, depth, height } = estateLayout(rows);
    return {
      name: "",
      build: "estate",
      heading: rows.at(-1)![0].heading,
      span: Math.max(width * 1.06, depth),
      angle: 0.23,
      pad: Math.hypot(width, depth) / 2 + 1,
      target: height * 0.36,
      pitch: 0.94,
    };
  }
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
      height = b.style === "bridge" ? 180 : b.floors * (b.floors > 14 ? 4 : 3.35);
    if (["angsana", "eden", "peylaa", "terraced", "vela"].includes(b.style)) {
      const [span, angle, pitch, target] =
        b.style === "angsana"
          ? [162, 0.09, 0.68, 9]
          : b.style === "eden"
            ? [159, -0.59, 1.36, 5]
            : b.style === "peylaa"
              ? [139, -0.12, 2.3, 6]
              : b.style === "terraced"
                ? [149, -0.45, 1.1, 14]
                : [154, -0.39, 0.33, 74];
      return {
        name: "",
        build: "development",
        heading: b.heading,
        span,
        pad: Math.hypot(w, d) / 2 + 1,
        target,
        angle,
        pitch,
      };
    }
    if (b.style === "anava")
      return {
        name: "",
        build: "development",
        heading: b.heading,
        span: 162,
        pad: Math.hypot(w, d) / 2 + 1,
        target: 6,
        angle: 2.75,
        pitch: 1.36,
      };
    if (b.style === "astra")
      return {
        name: "The Astra Samui",
        build: "development",
        heading: b.heading,
        span: 115,
        pad: 70,
        target: 4,
        angle: -1.27,
        pitch: 0.94,
      };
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
