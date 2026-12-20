import destinations from "../src/data/destinations.json";

interface PageContext {
  request: Request;
  next(): Promise<Response>;
  env: { ASSETS: { fetch(request: Request): Promise<Response> } };
}

// Both hostnames use the same Pages deployment, including the terrain and image assets.
export async function onRequest({ request, next, env }: PageContext) {
  const url = new URL(request.url);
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
