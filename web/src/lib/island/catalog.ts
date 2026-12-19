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
} as const;
export function designFor(id: string) {
  return Object.hasOwn(designs, id) ? designs[id as keyof typeof designs] : undefined;
}
