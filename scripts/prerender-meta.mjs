// Runs after `vite build`. The site is a client-rendered SPA, so every URL
// returns the same index.html and link scrapers (Slack, Facebook, LinkedIn,
// iMessage) that don't run JavaScript see no title, description or image.
// This writes one copy of dist/index.html per page in src/data/seo.js with that
// page's head tags filled in. Vercel serves a real file before it applies the
// catch-all rewrite, so /about gets dist/about/index.html.
//
// The tags carry data-prerender and src/main.jsx removes them before React
// renders, so <PageHead> is still the only thing that owns the head in a
// browser.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { allSeoPages } from "../src/data/seo.js";
import { SITE_URL } from "../src/data/site.js";
import { headTags } from "../src/lib/headTags.js";

const MARK = "<!-- seo:start -->";
const END = "<!-- seo:end -->";
const dist = new URL("../dist/", import.meta.url);
const template = readFileSync(new URL("index.html", dist), "utf8");
if (!template.includes(MARK) || !template.includes(END)) {
  throw new Error("dist/index.html has no seo:start/seo:end markers");
}

const escape = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function render(page) {
  const lines = headTags({
    title: page.title,
    description: page.description,
    url: `${SITE_URL}${page.path}`,
    imageUrl: `${SITE_URL}${page.image}`,
    type: page.type,
  }).map(({ tag, text, ...attrs }) => {
    const attributes = Object.entries(attrs)
      .map(([name, value]) => ` ${name}="${escape(value)}"`)
      .join("");
    return tag === "title"
      ? `<title data-prerender>${escape(text)}</title>`
      : `<${tag} data-prerender${attributes} />`;
  });
  if (page.jsonLd) {
    // "<" escaped for the same reason as components/JsonLd.jsx.
    const json = JSON.stringify(page.jsonLd).replace(/</g, "\\u003c");
    lines.push(`<script data-prerender type="application/ld+json">${json}</script>`);
  }
  return lines.join("\n    ");
}

const withHead = (page) =>
  template.replace(
    new RegExp(`${MARK}[\\s\\S]*?${END}`),
    `${MARK}\n    ${render(page)}\n    ${END}`,
  );

let count = 0;
for (const page of allSeoPages()) {
  if (page.title.length > 60) console.warn(`seo: title ${page.title.length} > 60 on ${page.path}`);
  if (page.description.length > 160) console.warn(`seo: description ${page.description.length} > 160 on ${page.path}`);
  if (page.path === "/") {
    writeFileSync(new URL("index.html", dist), withHead(page));
  } else {
    mkdirSync(new URL(`.${page.path}/`, dist), { recursive: true });
    writeFileSync(new URL(`.${page.path}/index.html`, dist), withHead(page));
  }
  count += 1;
}
console.log(`prerender: ${count} pages`);
