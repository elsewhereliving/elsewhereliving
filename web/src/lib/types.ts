// Elsewhere Living — shared content types.
// These mirror the per-property JSON files under src/content/.

export interface Feature {
  /** Label, e.g. "Horizon-edge infinity pool" */
  l: string;
  /** Icon key, e.g. "pool" (see components/react/icons) */
  i: string;
}

export interface Listing {
  id: string;
  image: string;
  gallery: string[];
  location: string;
  place?: string;
  mapQuery?: string;
  market: string;
  title: string;
  type: "Villa" | "Condominium" | "Land" | string;
  view: string | string[];
  status: "Move-In Ready" | "Off-Plan" | string | string[];
  beds: number;
  bedsLabel?: string;
  baths: number | string;
  interior?: string;
  plot?: string | null;
  year?: number | null;
  // --- Source price (what the owner enters) -------------------------------
  /** The real price in its native currency, e.g. 45000000 for ฿45,000,000. */
  priceOriginalNum?: number | null;
  /** ISO currency code of priceOriginalNum: "THB" | "USD" | "EUR" | … */
  priceCurrency?: string;
  /** Show the USD price as "From $X" (a starting price). */
  priceFrom?: boolean;
  // --- Computed at build from live FX rates (see lib/price.ts) ------------
  /** USD amount, derived from priceOriginalNum at the latest rate. */
  priceNum: number;
  /** Formatted USD display, e.g. "$2,577,845" or "Price on request". */
  price: string;
  /** Formatted native price for the hover tooltip (omitted when USD). */
  priceOriginal?: string;
  /** Legacy hand-set sort weight — no longer used for sorting; see `created`. */
  added?: number;
  /** Epoch ms the property was added — the recency key for the "Newest" sort. */
  created?: number;
  ownership?: string;
  /** Lease term, only when it can be extended or is unusually long, e.g.
   *  "30 years, extendable by 30". Ranks the project above plain leaseholds for
   *  capital growth on /invest/ and shows as the Lease row there. */
  leaseTerm?: string;
  /** Frontage, shown as its own spec row under Plot size, e.g. "149 m beach · 192 m road". */
  frontage?: string;
  yield?: string;
  /** One-line investment summary — the "why it fits" line on /invest/ and a
   *  highlight on the property page. Facts that hold at the "from" price. */
  highlight?: string;
  /** Units still for sale in the project, and how many it has in all — the
   *  Availability row on /invest/. Update as units sell. */
  unitsLeft?: number;
  unitsTotal?: number;
  /** Stock-exchange listing of the developer, e.g. "SET: ORN" — ranks it up
   *  for capital growth on /invest/ and shows as the Developer row there. */
  listedDeveloper?: string;
  /** YouTube film — embedded in the Film section and opened by "Watch video". */
  video?: string;
  /** Instagram post/reel — used only when there's no YouTube film. */
  instagram?: string;
  /** Off-market: reachable only by its direct URL. Left out of the public index,
   *  homepage, search, saved, related rows and the sitemap, and served noindex.
   *  The file name (id) should carry a random token so the link can't be guessed. */
  offMarket?: boolean;
  /** Show on the homepage "featured" row (set in /admin). */
  featured?: boolean;
  /** Order within the homepage featured row — lower shows first. */
  featuredOrder?: number;
  /** Studio: 1-based featured order (preferred over featuredOrder). */
  featuredRank?: number | null;
  /** Studio: cover crop focus, e.g. "50% 30%" (object-position). */
  imageFocal?: string;
  /** Studio: per-image focal map keyed by URL. */
  focals?: Record<string, string>;
  blurb: string;
  /** Optional search title. Used when the generated title would collide or clip poorly. */
  seoTitle?: string;
  /** Optional search snippet. Used when the generated description would collide. */
  seoDescription?: string;
  detail: string;
  features: Feature[];
}

export interface Rental {
  id: string;
  image: string;
  gallery: string[];
  location: string;
  place?: string;
  mapQuery?: string;
  title: string;
  view: string | string[];
  beds: number;
  bedsLabel?: string;
  baths: number | string;
  guests?: number;
  guestsLabel?: string;
  occupancy?: string;
  size?: string;
  // --- Source price (what the owner enters) -------------------------------
  /** The real nightly rate in its native currency, e.g. 18000000 for IDR. */
  nightlyOriginalNum?: number | null;
  /** ISO currency code of nightlyOriginalNum: "USD" | "IDR" | "THB" | … */
  nightlyCurrency?: string;
  /** When true, shown as a fixed nightly price (no "From" prefix/eyebrow). */
  nightlyFixed?: boolean;
  // --- Computed at build from live FX rates (see lib/price.ts) ------------
  /** USD nightly amount, derived from nightlyOriginalNum at the latest rate. */
  nightlyNum: number;
  /** Formatted USD display, e.g. "$1,215" or "Price on request". */
  nightly: string;
  /** Formatted native price for the hover tooltip (omitted when USD). */
  nightlyOriginal?: string;
  note?: string;
  sleeps?: string;
  /** Epoch ms the property was added — the recency key for the "Newest" sort. */
  created?: number;
  /** YouTube film — embedded in the Film section and opened by "Watch video". */
  video?: string;
  /** Instagram post/reel — used only when there's no YouTube film. */
  instagram?: string;
  featured?: boolean;
  featuredRank?: number | null;
  imageFocal?: string;
  focals?: Record<string, string>;
  blurb: string;
  /** Optional search title. Used when the generated title would collide or clip poorly. */
  seoTitle?: string;
  /** Optional search snippet. Used when the generated description would collide. */
  seoDescription?: string;
  detail: string;
  features: Feature[];
}

export interface Market { name: string; country: string; note: string; }
export interface CustomStep { n: string; t: string; b: string; }
export interface CustomLocation { market: string; from: string; note: string; image: string; }
export interface Pillar { n: string; title: string; body: string; }
export interface Persona { i: string; k: string; b: string; }
export interface Differentiator { i: string; t: string; b: string; }
export interface Testimonial { quote: string; name: string; place: string; }
export interface Contact { email: string; whatsapp: string; whatsappRaw: string; site: string; }

export interface SiteContent {
  markets: Market[];
  customSteps: CustomStep[];
  customLocations: CustomLocation[];
  pillars: Pillar[];
  personas: Persona[];
  differentiators: Differentiator[];
  testimonials: Testimonial[];
  contact: Contact;
}
