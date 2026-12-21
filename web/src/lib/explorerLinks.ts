// Production builds link to the 3d.elsewhere.living host. Cloudflare branch previews
// and local servers keep visitors on their own host, using the explorer's own paths.
const branch = typeof process !== "undefined" ? process.env.CF_PAGES_BRANCH : undefined;
const live = import.meta.env.PROD && (!branch || branch === "main");
const origin = live ? "https://3d.elsewhere.living" : "";
export const explorerHome = origin || "/island/explore/";
export const explorerUrl = (region: string) =>
  live ? origin + "/" + region : region === "samui" ? "/island/" : `/island/${region}/`;
export const mainSite = live ? "https://elsewhere.living" : "";
