// Title, description, share image and structured data for each indexable page.
// Plain JS (no JSX, no browser globals): the pages read it through <PageHead>,
// and scripts/prerender-meta.mjs reads the same entries to write static head
// tags into dist, so link scrapers that don't run JavaScript still get a
// preview. Edit copy here, not in the pages.
//
// Lengths follow search results: title <= 60 characters, description <= 160.
// The prerender script warns when an entry is over.
import { caseStudies } from "./caseStudies.js";
import { work } from "./work.js";
import {
  CONTACT_EMAIL,
  ORG_NAME,
  PHONE,
  SITE_URL,
  SOCIAL_LINKS,
} from "./site.js";

const url = (path) => `${SITE_URL}${path}`;

// Share images are 1200x630 crops of a page's masthead, written to public/og
// by scripts/generate-og-images.mjs. `source` is the masthead's site path;
// this derives where its crop lands: /images/de-tuesdays/masthead.jpg ->
// /og/de-tuesdays-masthead.jpg
export const ogImage = (source) =>
  `/og/${source.replace(/^\/images\//, "").replace(/\//g, "-").replace(/\.\w+$/, ".jpg")}`;

// The agency as one schema.org entity, referenced by @id from the other
// pages' structured data so search engines see one organisation, not several.
const ORG_ID = url("/#organization");
const ORGANIZATION_NODE = {
  "@type": "AdvertisingAgency",
  "@id": ORG_ID,
  name: ORG_NAME,
  url: SITE_URL,
  logo: url("/pwa-512x512.png"),
  email: CONTACT_EMAIL,
  telephone: PHONE.e164,
  foundingDate: "1948",
  sameAs: SOCIAL_LINKS.map((link) => link.href),
};

const PAGES = {
  "/": {
    title: "Davis Elen Advertising | Independent Ad Agency, Los Angeles",
    description:
      "Davis Elen is an independent advertising agency, in business since 1948. Creative and media working as one for Toyota, McDonald’s and Best Buy.",
    source: "/images/masthead.jpg",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        ORGANIZATION_NODE,
        {
          "@type": "WebSite",
          "@id": url("/#website"),
          url: SITE_URL,
          name: ORG_NAME,
          publisher: { "@id": ORG_ID },
        },
      ],
    },
  },
  "/about": {
    title: "About Davis Elen | Independent Since 1948",
    description:
      "No holding company, no parent. Davis Elen is one of the largest independently owned ad agencies in the U.S. Meet the people behind the work.",
    source: "/images/about-masthead.jpg",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Davis Elen",
      url: url("/about"),
      mainEntity: { "@id": ORG_ID },
    },
  },
  "/about/retail-presence-map": {
    title: "Retail Presence Map | Davis Elen",
    description:
      "Where our clients’ stores are: 76 Toyota dealers, 2,654 McDonald’s, 1,056 Best Buy and 254 Smart & Final locations across the country.",
    source: "/images/about-masthead.jpg",
  },
  "/careers": {
    title: "Careers at Davis Elen | Advertising Jobs",
    description:
      "Explore open roles at Davis Elen, an independent ad agency with offices in Los Angeles, San Diego, Seattle, Denver, Arlington and Kansas City.",
    source: "/images/careers-masthead.jpg",
  },
  "/contact": {
    title: "Contact Davis Elen | Offices in LA, Seattle, Denver",
    description:
      "Tell us what you’re working on. Davis Elen has offices in Los Angeles, San Diego, Seattle, Denver, Arlington and Kansas City. We’d love to hear about it.",
    source: "/images/contact-masthead.jpg",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Davis Elen",
    description:
      "How Davis Elen collects, uses and protects personal information on daviselen.com, and the choices you have.",
    source: "/images/about-masthead.jpg",
  },
  "/work/social-media": {
    title: "Social Media Marketing | Davis Elen",
    description:
      "Fifteen years of paid, organic, influencer and social PR for Toyota and McDonald’s. Five Shorty nominations and a One Award for a social docuseries.",
    source: "/images/social-media-masthead.jpg",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Social Media Marketing",
      serviceType: "Social media marketing",
      url: url("/work/social-media"),
      provider: { "@id": ORG_ID },
    },
  },
  "/work/dice-branding": {
    title: "Dice: We Speak Tech | Davis Elen",
    description:
      "Davis Elen rebuilt the Dice.com brand from the ground up, covering messaging, visual identity and advertising around one ownable truth: Where tech connects.",
    source: "/images/work-dice-masthead.jpg",
    type: "article",
  },
  "/work/lakers-and-toyota-legendary-partners": {
    title: "Lakers & Toyota: Legendary Partners Since 1976 | Davis Elen",
    description:
      "Davis Elen marks 50 years of the Lakers and Toyota partnership across broadcast, experiential, out-of-home and digital.",
    source: "/images/work-legendary-partners-masthead.jpg",
    type: "article",
  },
  "/work/super-snorkel-tours": {
    title: "Super Snorkel Tours: Body Glove Cruises | Davis Elen",
    description:
      "Davis Elen turned Hawaii visitors into Body Glove Cruises adventurers with a Kona airport takeover and an online campaign with a 4.2x return on ad spend.",
    source: "/images/work-bgc-masthead.jpg",
    type: "article",
  },
  "/work/public-relations": {
    title: "Consumer PR & Brand Management | Davis Elen",
    description:
      "Davis Elen pairs a traditional PR foundation with digital-first storytelling: media relations, crisis management, influencer partnerships and purposeful work.",
    source: "/images/public-relations-masthead.jpg",
  },
  "/de-tuesdays": {
    title: "DE Tuesdays | Davis Elen",
    description:
      "DE Tuesdays is Davis Elen’s monthly agency-wide get-together: guest speakers, lunch and a break to mingle with colleagues. Browse the posters.",
    source: "/images/de-tuesdays/masthead.jpg",
  },
};

// Cut at a word boundary so a long case-study paragraph still fits a snippet.
function clip(text, max = 160) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

// Contentful rich text: the first paragraph line long enough to be a sentence,
// with any press-release dateline ("LOS ANGELES (May 1, 2019) –") dropped,
// clipped to a snippet. Fallback for news articles with no description field.
// The migrated text lost the spaces around hyperlinks, so children join with
// one, and newline text nodes mark line breaks inside a paragraph.
const MIN_EXCERPT = 40;
const DATELINE =
  /^[A-Z][A-Z .,]+(?:,? [A-Za-z.]+\.)?\s*\(?[^–—)]{0,30}\)?\s*[–—]\s*(?:[A-Z][a-z]+ \d{1,2}, \d{4}\s*[–—]\s*)?/;
const nodeText = (node) =>
  node.value ?? (node.content ?? []).map(nodeText).join(" ");
export function articleExcerpt(doc) {
  for (const node of doc?.content ?? []) {
    if (node.nodeType !== "paragraph") continue;
    const lines = nodeText(node)
      .replace(/[\u200b-\u200d\ufeff]/g, "")
      .replace(/[^\S\n]+/g, " ")
      .replace(/ ([.,;:!?)”]|’(?=(?:s|t|re|ve|ll|d|m)\b))/g, "$1")
      .split(/\s*\n\s*/);
    for (const line of lines) {
      const text = line.trim().replace(DATELINE, "");
      if (text.length >= MIN_EXCERPT) return clip(text);
    }
  }
  return "";
}

// The generic /work/:slug pages. Their share image is the portfolio card's
// picture, which is the one thing in work.js that is specific to each study.
const studySource = (slug) =>
  work.find((entry) => entry.to === `/work/${slug}`)?.src ??
  "/images/contact-masthead.jpg";

export function caseStudySeo(slug) {
  const study = caseStudies[slug];
  if (!study) return null;
  return {
    title: `${study.campaign}: ${study.client} | Davis Elen`,
    description: clip(study.copy),
    path: `/work/${slug}`,
    image: ogImage(studySource(slug)),
    type: "article",
  };
}

// Ready for <PageHead {...pageSeo("/about")} />.
export function pageSeo(path) {
  const { source, ...rest } = PAGES[path];
  return { type: "website", ...rest, path, image: ogImage(source) };
}

const genericSlugs = () =>
  Object.keys(caseStudies).filter((slug) => !PAGES[`/work/${slug}`]);

// Every page the static head tags and share images are generated for: the
// entries above plus each generic case study (those with a static page of
// their own are already listed).
export const allSeoPages = () => [
  ...Object.keys(PAGES).map(pageSeo),
  ...genericSlugs().map(caseStudySeo),
];

// Masthead paths the share images are cut from, for the generator.
export const ogSources = () => [
  ...new Set([
    ...Object.values(PAGES).map((page) => page.source),
    ...genericSlugs().map(studySource),
  ]),
];
