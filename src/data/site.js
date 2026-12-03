// Facts about Davis Elen that several pages, the footer, structured data and the
// API all repeat. Plain JS, no JSX or browser globals: the Vercel functions in
// ./api and the Node prebuild scripts import this too.

// Non-www is the canonical origin.
export const SITE_URL = "https://daviselen.com";
export const ORG_NAME = "Davis Elen Advertising";

// schema.org Organization, as referenced by `creator`, `publisher`, `provider`
// and `hiringOrganization`.
export const ORGANIZATION = {
  "@type": "Organization",
  name: ORG_NAME,
  url: SITE_URL,
};

// The agency's social profiles: shown in the footer, listed as `sameAs` in the
// home page's structured data.
export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/daviselen" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/daviselen" },
  { label: "YouTube", href: "https://www.youtube.com/@daviselenadvertising" },
  { label: "Facebook", href: "https://www.facebook.com/daviselen" },
  { label: "X (Twitter)", href: "https://x.com/daviselen" },
];

export const CONTACT_EMAIL = "contact@daviselen.com";

// One main line, written the three ways it is shown or linked.
export const PHONE = {
  display: "(213) 688-7000",
  dotted: "213.688.7000",
  tel: "2136887000",
  e164: "+1-213-688-7000",
};

// Where each office is, keyed by the same ids as the Contact page's
// `locationsData`. The page shows them; /api/locations sorts them by distance
// from the visitor.
export const OFFICE_COORDINATES = [
  { id: 1, latitude: 34.04677624710386, longitude: -118.262972794232 },
  { id: 2, latitude: 33.082276406297, longitude: -117.26650509742225 },
  { id: 3, latitude: 47.614824486545736, longitude: -122.33964785782985 },
  { id: 4, latitude: 39.74772132744277, longitude: -104.98947169919487 },
  { id: 5, latitude: 38.88047980986965, longitude: -77.11097442994593 },
  { id: 6, latitude: 39.041445408733466, longitude: -94.5923468712363 },
];

// The Contact form's subject choices. api/contactRoutes.js decides which inbox
// each one reaches; the department addresses stay there, server-side.
export const CONTACT_TOPICS = [
  "New Business Inquiry",
  "Public Relations",
  "Media Planning & Buying",
  "Media Billing",
  "Social Media & UGC",
  "Careers",
];
