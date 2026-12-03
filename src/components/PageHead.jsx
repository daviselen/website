// Document head for a page: title, description, canonical, Open Graph, Twitter
// card and, optionally, JSON-LD. React 19 hoists <title>/<meta>/<link> into
// <head> wherever they render, so pages drop this in at the top of their <main>.
export const SITE_URL = "https://www.daviselen.com";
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
    creator: {
      "@type": "Organization",
      name: "Davis Elen Advertising",
      url: SITE_URL,
    },
  };
}

// `path` and `image` are site-relative; both are made absolute here because
// canonical and og:* URLs must be.
export default function PageHead({
  title,
  description,
  path,
  image,
  type = "website",
  jsonLd,
}) {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && (
        <script type="application/ld+json">
          {/* "<" escaped so a "</script>" in the data can't end the tag early. */}
          {JSON.stringify(jsonLd).replace(/</g, "\\u003c")}
        </script>
      )}
    </>
  );
}
