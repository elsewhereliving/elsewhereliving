// Elsewhere Living — search-engine helpers.
//
// One place for everything that shapes how a page reads to Google: market
// landing-page URLs, <title>/<meta description> for listing and rental detail
// pages, and the JSON-LD blocks (breadcrumbs, listing, FAQ, item list).
//
// The public titles of properties are editorial ("Beachfront Sunrise Pool
// Villa") and rarely name the island — so the <title> and description add the
// "for sale / for rent in <area>, <market>" context that searchers type.

import type { Listing, Rental } from "./types";
import { locality, rentDest, bedsMax } from "./format";
import { optImg } from "./img";

export const SITE = "https://elsewhere.living";
const BRAND = "Elsewhere Living";

/** "Koh Samui" → "koh-samui" */
export function marketSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Landing page listing every property for sale in a market. */
export const saleMarketHref = (market: string) => `/properties/${marketSlug(market)}/`;
/** Landing page listing every rental in a destination. */
export const rentMarketHref = (dest: string) => `/rentals/${marketSlug(dest)}/`;

/** Rental destinations that have a landing page (src/pages/rentals/<slug>.astro). */
export const RENT_MARKETS = ["Koh Samui", "Phuket", "Bali", "Lombok"] as const;

const has = (haystack: string, needle: string) =>
  !!needle && haystack.toLowerCase().includes(needle.toLowerCase());

/** Where a property is, minus anything its title already says. */
function placeSuffix(title: string, area: string, market: string): string {
  const parts = [area, market].filter((p, i, a) => p && a.indexOf(p) === i && !has(title, p));
  return parts.join(", ");
}

/** Cut at a word boundary so a description never ends mid-word. */
export function clip(text: string, max = 300): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[\s,;:·—–-]+$/, "") + "…";
}

const bedsText = (item: { beds?: number | string | null; bedsLabel?: string | null }) => {
  const label = String(item.bedsLabel || "").trim();
  if (label && /\d/.test(label) && label.length <= 6) return `${label}-bedroom`;
  const n = bedsMax(item);
  return n > 0 ? `${n}-bedroom` : "";
};

// ---------------------------------------------------------------- detail pages

// Editorial titles are long; search results show ~60 characters. Keep the
// brand suffix only when it fits, so the words that matter aren't crowded out.
const withBrand = (t: string) => (t.length + BRAND.length + 3 <= 70 ? `${t} | ${BRAND}` : t);

export function listingSeoTitle(l: Listing): string {
  const where = placeSuffix(l.title, locality(l.location), l.market);
  return withBrand(`${l.title} · For Sale${where ? ` in ${where}` : ""}`);
}

export function listingSeoDescription(l: Listing): string {
  const kind = l.type === "Condominium" ? "condominium" : l.type === "Land" ? "land plot" : "villa";
  const beds = l.type === "Land" ? "" : bedsText(l);
  const area = [locality(l.location), l.market].filter((p, i, a) => p && a.indexOf(p) === i).join(", ");
  // l.price already carries "From " on starting prices (see formatUsd).
  const price = l.priceNum ? ` — ${l.price.replace(/^From /, "from ")}` : "";
  const lead = `${[beds, kind].filter(Boolean).join(" ")} for sale in ${area}${price}.`;
  return clip(`${lead.charAt(0).toUpperCase()}${lead.slice(1)} ${l.blurb}`);
}

export function rentalSeoTitle(r: Rental): string {
  const where = placeSuffix(r.title, locality(r.location), rentDest(r.location));
  const noun = has(r.title, "villa") ? "For Rent" : "Villa for Rent";
  return withBrand(`${r.title} · ${noun}${where ? ` in ${where}` : ""}`);
}

export function rentalSeoDescription(r: Rental): string {
  const dest = rentDest(r.location);
  const area = [locality(r.location), dest].filter((p, i, a) => p && a.indexOf(p) === i).join(", ");
  const beds = bedsText(r);
  const sleeps = r.guestsLabel || r.guests ? `, sleeps ${r.guestsLabel || r.guests}` : "";
  const price = r.nightlyNum ? ` — ${r.nightlyFixed ? "" : "from "}${r.nightly} per night` : "";
  const lead = `${[beds, "villa"].filter(Boolean).join(" ")} for rent in ${area}${sleeps}${price}.`;
  return clip(`${lead.charAt(0).toUpperCase()}${lead.slice(1)} ${r.blurb}`);
}

// --------------------------------------------------------------------- JSON-LD

const abs = (path: string) => new URL(path, SITE).href;

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: abs(t.path),
    })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function itemListLd(name: string, items: { title: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.title,
      url: abs(it.path),
    })),
  };
}

/** "9.5560,100.0560" → GeoCoordinates (undefined when it isn't a lat,lng pair). */
function geo(mapQuery?: string) {
  const m = String(mapQuery || "").match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  return m ? { "@type": "GeoCoordinates", latitude: Number(m[1]), longitude: Number(m[2]) } : undefined;
}

function address(location: string) {
  const p = location.split(" · ").filter(Boolean);
  const country = p[p.length - 1];
  return {
    "@type": "PostalAddress",
    ...(p.length >= 2 ? { addressLocality: p[0] } : {}),
    ...(p.length >= 3 ? { addressRegion: p[p.length - 2] } : {}),
    addressCountry: country,
  };
}

const sizeValue = (s?: string | null) => {
  const m = String(s || "").match(/^≈?([\d,.]+)\+?\s?m²$/);
  return m ? { "@type": "QuantitativeValue", value: Number(m[1].replace(/,/g, "")), unitCode: "MTK" } : undefined;
};

// Structured-data images use the optimized 1366px WebP variants. The original
// /assets/listings/*.jpg files are removed from the deployment by
// scripts/prune-dist-originals.mjs, so pointing at them produced 404s.
const images = (gallery: string[] | undefined) =>
  gallery?.slice(0, 8).map((s) => abs(optImg(s, "main")));

export function listingLd(l: Listing) {
  const url = abs(`/property/${l.id}/`);
  const isLand = l.type === "Land";
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: l.title,
    description: l.blurb,
    url,
    image: images(l.gallery),
    ...(l.created ? { datePosted: new Date(l.created).toISOString().slice(0, 10) } : {}),
    ...(l.priceNum
      ? {
          offers: {
            "@type": "Offer",
            price: l.priceNum,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url,
          },
        }
      : {}),
    mainEntity: {
      "@type": isLand ? "Place" : l.type === "Condominium" ? "Apartment" : "House",
      name: l.title,
      address: address(l.location),
      ...(geo(l.mapQuery) ? { geo: geo(l.mapQuery) } : {}),
      ...(!isLand && Number(l.beds) > 0 ? { numberOfBedrooms: Number(l.beds) } : {}),
      ...(!isLand && Number(l.baths) > 0 ? { numberOfBathroomsTotal: Number(l.baths) } : {}),
      ...(!isLand && sizeValue(l.interior) ? { floorSize: sizeValue(l.interior) } : {}),
    },
  };
}

export function rentalLd(r: Rental) {
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: r.title,
    description: r.blurb,
    url: abs(`/rentals/${r.id}/`),
    image: images(r.gallery),
    address: address(r.location),
    ...(geo(r.mapQuery) ? { geo: geo(r.mapQuery) } : {}),
    ...(Number(r.beds) > 0 ? { numberOfRooms: Number(r.beds) } : {}),
    ...(r.nightlyNum ? { priceRange: `${r.nightlyFixed ? "" : "From "}${r.nightly} per night` } : {}),
  };
}
