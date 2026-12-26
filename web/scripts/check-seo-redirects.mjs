// Unit-check the Pages Function redirect rules without a Cloudflare runtime.
import { seoRedirectLocation } from "../functions/_middleware.ts";

const cases = [
  {
    name: "www nested path keeps query",
    url: "https://www.elsewhere.living/properties/koh-samui/?foo=1",
    expect: "https://elsewhere.living/properties/koh-samui/?foo=1",
  },
  {
    name: "apex nested path is not redirected",
    url: "https://elsewhere.living/properties/koh-samui/",
    expect: null,
  },
  {
    name: "pages.dev preview is not redirected",
    url: "https://preview.elsewhereliving.pages.dev/",
    expect: null,
  },
  {
    name: "localhost is not redirected",
    url: "http://localhost:4321/properties/koh-samui/?foo=1",
    expect: null,
  },
  {
    name: "sitemap.xml on apex goes to sitemap index",
    url: "https://elsewhere.living/sitemap.xml",
    expect: "https://elsewhere.living/sitemap-index.xml",
  },
  {
    name: "sitemap.xml on www goes straight to apex index",
    url: "https://www.elsewhere.living/sitemap.xml?x=1",
    expect: "https://elsewhere.living/sitemap-index.xml?x=1",
  },
  {
    name: "www rental detail preserves path",
    url: "https://www.elsewhere.living/rentals/r-phuket-laguna-coral-four-bed-pool-villa/",
    expect: "https://elsewhere.living/rentals/r-phuket-laguna-coral-four-bed-pool-villa/",
  },
];

let failed = 0;
for (const c of cases) {
  const got = seoRedirectLocation(new Request(c.url));
  if (got !== c.expect) {
    failed++;
    console.error(`FAIL ${c.name}\n  got:    ${got}\n  expect: ${c.expect}`);
  } else {
    console.log(`ok  ${c.name}`);
  }
}

if (failed) {
  console.error(`\n${failed} redirect check(s) failed`);
  process.exit(1);
}
console.log(`\n${cases.length} redirect checks passed`);
