// Keep static previews navigable without a DNS or Pages setup.
const origin = import.meta.env.PROD ? "https://3d.elsewhere.living" : "";
export const explorerHome = origin || "/island/explore/";
export const explorerUrl = (region: string) => origin + "/" + region;
export const mainSite = import.meta.env.PROD ? "https://elsewhere.living" : "";
