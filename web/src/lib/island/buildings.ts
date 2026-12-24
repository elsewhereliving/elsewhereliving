// Approximate exterior envelopes for framing. Shared buildings keep the same
// profile for each unit. These values are visual estimates, not floor schedules.
export type Building = {
  style:
    | "angsana"
    | "ocean"
    | "riverside"
    | "crown"
    | "bands"
    | "frames"
    | "steps"
    | "langsuan"
    | "curves"
    | "opus"
    | "orla"
    | "bridge"
    | "garden"
    | "bronze"
    | "forest"
    | "eden"
    | "peylaa"
    | "vela"
    | "terraced"
    | "anava"
    | "astra";

  poolLevel?: number;
  lakeside?: boolean;
  // Units on offer, outlined in the model and given their own views.
  units?: "etro";
  floors: number;
  count: number;
  width: number;
  depth: number;
  heading: number;
};
const oceanview: Building = {
  style: "angsana",
  floors: 6,
  count: 3,
  width: 192,
  depth: 100,
  heading: -Math.PI / 2,
};
export const buildings: Record<string, Building> = {
  "r-phuket-bangtao-3bed-premium-residence": {
    style: "garden",
    floors: 7,
    count: 3,
    width: 46,
    depth: 18,
    heading: -1.58,
  },
  "r-phuket-laguna-oceanview-2bed-deluxe": oceanview,
  "r-phuket-laguna-oceanview-2bed-penthouse": oceanview,
  "anava-samui": { style: "anava", floors: 4, count: 14, width: 35, depth: 14, heading: 2.73 },
  // The drive exits on local +X. The road runs ~28° south of east at the pin.
  "the-astra-samui-bophut": { style: "astra", floors: 4, count: 3, width: 118, depth: 72, heading: 1.08 },
  "address-bali-pererenan-beachfront-residences": {
    style: "ocean",
    floors: 4,
    count: 1,
    width: 54,
    depth: 18,
    heading: 0.35,
  },
  "address-bali-pererenan-junior-penthouse-404": {
    style: "ocean",
    floors: 4,
    count: 1,
    width: 54,
    depth: 18,
    heading: 0.35,
  },
  "mo-residences-bangkok": { style: "riverside", floors: 52, count: 1, width: 38, depth: 30, heading: 0.33 },
  "noble-emmerse-phrom-phong": {
    poolLevel: 4,
    style: "crown",
    floors: 55,
    count: 1,
    width: 27,
    depth: 27,
    heading: 0.33,
  },
  "noble-form-thonglor-skyline-tower": {
    style: "bands",
    floors: 46,
    count: 1,
    width: 30,
    depth: 26,
    heading: 0.33,
  },
  "one89-wireless-bangkok": { style: "crown", floors: 52, count: 1, width: 39, depth: 32, heading: 0.33 },
  "porsche-design-tower-bangkok": {
    style: "frames",
    floors: 21,
    count: 1,
    width: 39,
    depth: 30,
    heading: 0.33,
  },
  "porsche-duplex-thonglor": { style: "frames", floors: 21, count: 1, width: 39, depth: 30, heading: 0.33 },
  "scope-langsuan-1bed-29th-floor-residence": {
    style: "langsuan",
    floors: 34,
    count: 1,
    width: 33,
    depth: 27,
    heading: 0.33,
  },
  "scope-langsuan-2bed-29th-floor-residence": {
    style: "langsuan",
    floors: 34,
    count: 1,
    width: 33,
    depth: 27,
    heading: 0.33,
  },
  "scope-thonglor-triplex": { style: "steps", floors: 32, count: 1, width: 26, depth: 23, heading: 0.33 },
  "strand-thonglor-2bed-20th-floor-residence": {
    style: "bands",
    floors: 30,
    count: 1,
    width: 29,
    depth: 21,
    heading: 0.33,
  },
  "alba-residences-palm": { style: "curves", floors: 7, count: 2, width: 56, depth: 24, heading: -0.64 },
  "opus-penthouse-dubai": { style: "opus", floors: 20, count: 1, width: 83, depth: 42, heading: -0.64 },
  "orla-luna-sky-palace": { style: "orla", floors: 11, count: 3, width: 44, depth: 23, heading: -0.64 },
  "orla-nova-penthouse": { style: "orla", floors: 11, count: 3, width: 44, depth: 23, heading: -0.64 },
  "orla-seaview-penthouse": { style: "orla", floors: 11, count: 3, width: 44, depth: 23, heading: -0.64 },
  "orla-sol-penthouse": { style: "orla", floors: 11, count: 3, width: 44, depth: 23, heading: -0.64 },
  "vela-pool-penthouse": { style: "vela", floors: 30, count: 1, width: 64, depth: 45, heading: -0.64 },
  "vela-viento-2br-study": { style: "bridge", floors: 41, count: 2, width: 40, depth: 27, heading: -0.64 },
  "vela-viento-4br-duplex": { style: "bridge", floors: 41, count: 2, width: 40, depth: 27, heading: -0.64 },
  "vela-viento-dubai": { style: "bridge", floors: 41, count: 2, width: 40, depth: 27, heading: -0.64 },
  "angsana-oceanview-laguna": oceanview,
  "ao-yon-three-bed-pool-suite-condo": {
    style: "ocean",
    floors: 3,
    count: 1,
    width: 28,
    depth: 14,
    heading: -1.6,
  },
  "ayana-heights-seaview-residence-penthouse-d701-near-layan-beach": {
    style: "garden",
    floors: 6,
    count: 8,
    width: 39,
    depth: 14,
    heading: -1.6,
  },
  "ayana-heights-seaview-residence-penthouse-d702-near-layan-beach": {
    style: "garden",
    floors: 6,
    count: 8,
    width: 39,
    depth: 14,
    heading: -1.6,
  },
  "ayana-heights-seaview-residence": {
    style: "garden",
    floors: 6,
    count: 8,
    width: 39,
    depth: 14,
    heading: -1.6,
  },
  "bang-tao-garden-courtyard-residences": {
    style: "peylaa",
    floors: 7,
    count: 3,
    width: 156,
    depth: 110,
    heading: 0,
  },
  "bang-tao-lakeside-condominium-residences": {
    lakeside: true,
    style: "garden",
    floors: 7,
    count: 3,
    width: 52,
    depth: 16,
    heading: -1.6,
  },
  "banyan-tree-oceanus": { style: "ocean", floors: 5, count: 1, width: 34, depth: 19, heading: -1.6 },
  "eden-residences-4bed-penthouse-gardens-of-eden-d402": {
    style: "eden",
    floors: 4,
    count: 7,
    width: 198,
    depth: 72,
    heading: 0,
  },
  "eden-residences-phuket-gardens-of-eden": {
    style: "eden",
    floors: 4,
    count: 7,
    width: 198,
    depth: 72,
    heading: 0,
  },
  "etro-residences-phuket-gardens-of-eden": {
    style: "eden",
    units: "etro",
    floors: 4,
    count: 7,
    width: 198,
    depth: 72,
    heading: 0,
  },
  "garrya-residences-bangtao-beachfront": {
    style: "curves",
    floors: 5,
    count: 6,
    width: 46,
    depth: 19,
    heading: -1.6,
  },
  "kiara-reserve-residences-layan": {
    style: "garden",
    floors: 5,
    count: 4,
    width: 35,
    depth: 15,
    heading: -1.6,
  },
  "layan-beach-resort-condominium-rooftop-pools": {
    style: "ocean",
    floors: 7,
    count: 5,
    width: 49,
    depth: 15,
    heading: -1.6,
  },
  "layan-forest-eco-residences-resort-amenities": {
    style: "forest",
    floors: 7,
    count: 15,
    width: 43,
    depth: 18,
    heading: -1.6,
  },
  "layan-verde-5bed-seaview-penthouse-a5-104": {
    style: "forest",
    floors: 7,
    count: 15,
    width: 43,
    depth: 18,
    heading: -1.6,
  },
  "layan-hillside-infinity-pool-residences": {
    style: "terraced",
    floors: 8,
    count: 3,
    width: 168,
    depth: 132,
    heading: -1.6,
  },
  "the-standard-residences-bang-tao": {
    style: "garden",
    floors: 7,
    count: 6,
    width: 44,
    depth: 14,
    heading: -1.6,
  },
};

export function campus(b: Building) {
  if (b.style === "anava") return [124, 108];
  if (b.style === "astra") return [b.width, b.depth];
  if (["angsana", "eden", "peylaa", "vela", "terraced"].includes(b.style)) return [b.width, b.depth];
  if (b.style === "forest") return [158, 200];
  if (b.style === "orla") return [156, 82];
  if (b.style === "bridge") return [122, 65];
  if (b.count === 1) return [b.width + 14, b.depth + 22];
  return [2 * b.depth + 40, Math.ceil(b.count / 2) * (b.width + 6) + 4];
}
