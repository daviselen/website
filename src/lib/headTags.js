// The <head> tags every indexable page needs, as plain data. <PageHead> turns
// them into React elements; scripts/prerender-meta.mjs turns the same list into
// static HTML, so the client and the prerendered copy cannot drift apart.
import { ORG_NAME } from "../data/site.js";

export function headTags({ title, description, url, imageUrl, type }) {
  return [
    { tag: "title", text: title },
    { tag: "meta", name: "description", content: description },
    { tag: "link", rel: "canonical", href: url },
    { tag: "meta", property: "og:type", content: type },
    { tag: "meta", property: "og:site_name", content: ORG_NAME },
    { tag: "meta", property: "og:title", content: title },
    { tag: "meta", property: "og:description", content: description },
    { tag: "meta", property: "og:url", content: url },
    { tag: "meta", property: "og:image", content: imageUrl },
    { tag: "meta", property: "og:image:width", content: "1200" },
    { tag: "meta", property: "og:image:height", content: "630" },
    { tag: "meta", name: "twitter:card", content: "summary_large_image" },
    { tag: "meta", name: "twitter:title", content: title },
    { tag: "meta", name: "twitter:description", content: description },
    { tag: "meta", name: "twitter:image", content: imageUrl },
  ];
}
