// Moves the built project list into src/data/ for functions/api/invest-lead.ts.
// Cloudflare bundles functions after the build, so each deploy emails the same
// prices the site shows.
import { rename } from "node:fs/promises";
await rename("dist/invest-units.json", "src/data/invest-units.json");
