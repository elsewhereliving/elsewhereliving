// The subset of the Cloudflare Pages context consumed by this site's handlers.
type PagesFunction<Env> = (context: { request: Request; env: Env }) => Response | Promise<Response>;
