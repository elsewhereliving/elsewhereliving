// Shared host/path redirects for Cloudflare Pages Functions.
// Underscore-prefixed files are not given their own public route.

export const CANONICAL_HOST = "elsewhere.living";
export const WWW_HOST = "www.elsewhere.living";

const SAFE_METHODS = new Set(["GET", "HEAD"]);

export function isSitemapXmlPath(pathname: string): boolean {
  return pathname === "/sitemap.xml" || pathname === "/sitemap.xml/";
}

/** Absolute Location for a request that should 301, or null to continue. */
export function seoRedirectLocation(request: Request): string | null {
  if (!SAFE_METHODS.has(request.method)) return null;
  const url = new URL(request.url);
  const sitemap = isSitemapXmlPath(url.pathname);

  // www is never the public address. Preview hosts (*.pages.dev) and localhost
  // must keep serving as-is so branch deploys and local work stay usable.
  if (url.hostname === WWW_HOST) {
    const path = sitemap ? "/sitemap-index.xml" : url.pathname;
    return `https://${CANONICAL_HOST}${path}${url.search}`;
  }

  // Astro emits /sitemap-index.xml; crawlers still request /sitemap.xml.
  if (sitemap) {
    return `${url.origin}/sitemap-index.xml${url.search}`;
  }

  return null;
}

interface PageContext {
  request: Request;
  next(): Promise<Response>;
}

// Runs on every path, including static assets and nested routes such as
// /properties/koh-samui/ and /rentals/…. Top-level Functions alone cannot
// cover those URLs.
export async function onRequest({ request, next }: PageContext) {
  const location = seoRedirectLocation(request);
  if (location) return Response.redirect(location, 301);
  return next();
}
