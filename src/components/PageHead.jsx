// Document head for a page: title, description, canonical, Open Graph, Twitter
// card and, optionally, JSON-LD. React 19 hoists <title>/<meta>/<link> into
// <head> wherever they render, so pages drop this in at the top of their <main>.
// The tag list lives in lib/headTags.js, shared with the build-time prerender.
import { createElement } from "react";
import JsonLd from "./JsonLd.jsx";
import { headTags } from "../lib/headTags.js";
import { ORGANIZATION, SITE_URL } from "../data/site.js";

export const absoluteUrl = (path) => `${SITE_URL}${path}`;

// schema.org CreativeWork for a piece of Davis Elen work. `about` is the brand
// (or brands) the work is for.
export function creativeWorkLd({ name, description, path, image, about }) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name,
    description,
    url: absoluteUrl(path),
    image: absoluteUrl(image),
    about,
    creator: ORGANIZATION,
  };
}

// `path` and `image` are site-relative; both are made absolute here because
// canonical and og:* URLs must be. Most pages spread their entry from
// data/seo.js: <PageHead {...pageSeo("/about")} />.
export default function PageHead({
  title,
  description,
  path,
  image,
  type = "website",
  jsonLd,
}) {
  const tags = headTags({
    title,
    description,
    url: absoluteUrl(path),
    imageUrl: absoluteUrl(image),
    type,
  });
  return (
    <>
      {tags.map(({ tag, text, ...attrs }) =>
        createElement(tag, { key: attrs.name ?? attrs.property ?? attrs.rel ?? tag, ...attrs }, text),
      )}
      {jsonLd && <JsonLd data={jsonLd} />}
    </>
  );
}
