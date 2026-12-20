// Slim listing/rental shapes for the filter pages (/properties/, /rentals/,
// /saved/). Those pages embed every item in the HTML, so anything the cards
// don't show is dropped: galleries, full descriptions and feature lists were
// ~87% of the data. Search still covers the description and features through
// `search`, a de-duplicated word list (matchesTerms matches word by word, so
// repeats and order don't matter).
import type { Listing, Rental } from "./types";

type Heavy = "gallery" | "detail" | "features" | "focals" | "mapQuery" | "video" | "instagram";

export type ListingItem = Omit<Listing, Heavy | "highlight"> & { search?: string };
export type RentalSlim = Omit<Rental, Heavy> & { search?: string };

function searchWords(item: Listing | Rental): string {
  const text = [item.detail, ...(item.features || []).map((f) => f.l)].filter(Boolean).join("\n");
  const words = text.toLowerCase().split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}฿$]+|[^\p{L}\p{N}%²]+$/gu, ""));
  // Two-word names ("Bang Tao") also get a joined copy, so "bangtao" still matches.
  const joined = [...text.matchAll(/(?=\b(\p{Lu}[\p{L}'’]+) (\p{Lu}[\p{L}'’]+))/gu)].map((m) => (m[1] + m[2]).toLowerCase());
  const uniq = [...new Set([...words, ...joined])].filter(Boolean);
  // A word contained in a longer one is already matched by it.
  const all = " " + uniq.join(" ") + " ";
  // "|" keeps neighbours apart: matchesTerms also looks at the text with its
  // spaces removed, where "spa" + "pets" would otherwise invent new matches.
  return "|" + uniq.filter((w) => all.split(w).length <= 2).join("|") + "|";
}

export function slimListing(l: Listing, withSearch = true): ListingItem {
  const { gallery, detail, features, focals, mapQuery, video, instagram, highlight, ...rest } = l;
  return withSearch ? { ...rest, search: searchWords(l) } : rest;
}

export function slimRental(r: Rental, withSearch = true): RentalSlim {
  const { gallery, detail, features, focals, mapQuery, video, instagram, ...rest } = r;
  return withSearch ? { ...rest, search: searchWords(r) } : rest;
}
