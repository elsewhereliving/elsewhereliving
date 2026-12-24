// Production builds link to the 3d.elsewhere.living host. Cloudflare branch previews
// and local servers keep visitors on their own host, using the explorer's own paths.
const branch = typeof process !== "undefined" ? process.env.CF_PAGES_BRANCH : undefined;
const live = import.meta.env.PROD && (!branch || branch === "main");
const origin = live ? "https://3d.elsewhere.living" : "";
export const explorerHome = origin || "/island/explore/";
export const explorerUrl = (region: string) =>
  live ? origin + "/" + region : region === "samui" ? "/island/" : `/island/${region}/`;
// Listings kept on the main site but left out of 3D: no pin, model or button.
export const hiddenFrom3d = new Set([
  "five-islands-hillside-villa-samui",
  "five-islands-stone-pavilion-villa-samui",
  "five-islands-seaview-hillside-land-4villa-estate",
  "r-samui-taling-ngam-five-islands-4bed-villa",
]);
export const mainSite = live ? "https://elsewhere.living" : "";
