// What the "Email me this shortlist" email says about each project. Built with
// the site, then moved by scripts/save-invest-units.mjs to src/data/, where
// functions/api/invest-lead.ts imports it. It is never published.
import { getListings } from "../lib/content";
import { getHubUnits } from "../lib/invest";

export async function GET() {
  const units = getHubUnits(await getListings()).map((u) => ({
    id: u.id,
    title: u.title,
    price: "$" + Math.round(u.priceNum).toLocaleString("en-US"),
    place: [u.area, u.market, u.country].join(", "),
    beds: u.kind === "land" ? "Land lot" : u.bedsText === "Studio" ? "Studio" : u.bedsText + (u.bedsText === "1" ? " bedroom" : " bedrooms"),
    tenure: u.tenure.join(" or ") + (u.leaseTerm && !u.freehold ? " (" + u.leaseTerm + ")" : "") + (u.freeholdOption ? ", also sold freehold to Thai buyers or through a Thai company" : ""),
    completion: u.completion || "",
    roi: [u.roi?.projected?.text, u.roi?.guaranteed?.text].filter(Boolean).join(", or "),
    url: "https://elsewhere.living" + u.href,
  }));
  return new Response(JSON.stringify(units, null, 1));
}
