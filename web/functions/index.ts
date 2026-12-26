import destinations from "../src/data/destinations.json";

// www.elsewhere.living is redirected for every path in functions/_middleware.ts.
const DUPLICATE_HOSTS = ["elsewhereliving.pages.dev"];

interface PageContext {
  request: Request;
  next(): Promise<Response>;
  env: { ASSETS: { fetch(request: Request): Promise<Response> } };
}

// Both hostnames use the same Pages deployment, including the terrain and image assets.
export async function onRequest({ request, next, env }: PageContext) {
  const url = new URL(request.url);
  // One address for search engines: the Pages test address serves the same
  // site, so send visitors and crawlers to elsewhere.living. /admin stays put
  // because its GitHub sign-in is tied to the address it was opened on. Preview
  // deployments (<hash>.elsewhereliving.pages.dev) are not matched.
  if (
    DUPLICATE_HOSTS.includes(url.hostname) &&
    ["GET", "HEAD"].includes(request.method) &&
    !/^\/admin\/?$/.test(url.pathname)
  ) {
    return Response.redirect(`https://elsewhere.living${url.pathname}${url.search}`, 301);
  }
  if (url.hostname !== "3d.elsewhere.living" || !["GET", "HEAD"].includes(request.method)) return next();
  const region = url.pathname.slice(1).replace(/\/$/, "");
  if (region && !destinations.some(({ id }) => id === region)) return next();
  if (region && url.pathname.endsWith("/")) {
    url.pathname = "/" + region;
    return Response.redirect(url.href, 308);
  }
  url.pathname = !region ? "/island/explore/" : region === "samui" ? "/island/" : `/island/${region}/`;
  return env.ASSETS.fetch(new Request(url, request));
}
