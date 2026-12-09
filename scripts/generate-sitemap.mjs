// Writes public/sitemap.xml from the static routes, the case studies and the
// news articles. Runs in prebuild; the output is gitignored. vercel.json
// rewrites every unknown path to index.html, so without this file (and
// public/robots.txt) crawlers get the SPA shell back for /sitemap.xml.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { caseStudies } from "../src/data/caseStudies.js";
import { SITE_URL } from "../src/data/site.js";

const STATIC_ROUTES = [
  "/",
  "/about",
  "/about/retail-presence-map",
  "/careers",
  "/contact",
  "/de-tuesdays",
  "/privacy-policy",
  "/work/social-media",
  "/work/lakers-and-toyota-legendary-partners",
  "/work/public-relations",
  "/work/dice-branding",
];

const newsDir = new URL("../src/data/news/", import.meta.url);
const articles = readdirSync(newsDir)
  .filter((f) => f.endsWith(".json") && f !== "manifest.json")
  .map((f) => {
    const slug = f.replace(/\.json$/, "");
    const entry = JSON.parse(readFileSync(new URL(f, newsDir), "utf8"))
      .entries?.[0];
    const published = entry?.fields?.publishedAt?.["en-US"];
    return {
      path: `/news/${slug}`,
      lastmod: published ? published.slice(0, 10) : undefined,
    };
  });

const urls = [
  ...STATIC_ROUTES.map((path) => ({ path })),
  ...Object.keys(caseStudies).map((slug) => ({ path: `/work/${slug}` })),
  ...articles,
].sort((a, b) => a.path.localeCompare(b.path));

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ path, lastmod }) =>
      `  <url><loc>${SITE_URL}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap: ${urls.length} URLs`);
