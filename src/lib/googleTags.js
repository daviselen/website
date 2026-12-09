import { isInternalUser } from "./posthog.js";
import { onConsentChange, persistenceAllowed } from "./consent.js";

const gtmId = import.meta.env.VITE_GTM_CONTAINER_ID;
const ga4Id = import.meta.env.VITE_GA_MEASUREMENT_ID;

// Two Google tags, both behind one gate: GA4 loaded directly (the tag the 2023
// site used) and the Google Tag Manager container (the Webflow site's). They
// only load where analytics persistence is allowed: anywhere /api/region says
// consent isn't required, or after an EEA/UK/CH visitor accepts the banner (see
// consent.js). Unknown countries never load them. Internal users
// (?internal=1, see posthog.js) and dev builds are skipped.
//
// The GTM container must NOT also hold a GA4 tag for this property, or every
// pageview counts twice. GA4's enhanced measurement reports SPA route changes
// on its own, so there is no manual page_view here.
let loaded = false;

function gtag() {
  window.dataLayer.push(arguments);
}

function addScript(src) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function loadGoogleTags() {
  window.dataLayer = window.dataLayer || [];
  // Re-accepting after a decline: both scripts are already on the page.
  if (ga4Id) window[`ga-disable-${ga4Id}`] = false;
  if (loaded) {
    gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  loaded = true;

  if (ga4Id) {
    gtag("js", new Date());
    gtag("config", ga4Id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`);
  }
  if (gtmId) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${gtmId}`);
  }
}

// Neither script can be unloaded. Withdraw consent for tags that honor Consent
// Mode, use Google's documented GA4 kill switch, and clear the _ga cookies
// already set.
function stopGoogleTags() {
  if (!loaded) return;
  gtag("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  if (ga4Id) window[`ga-disable-${ga4Id}`] = true;
  const hosts = [location.hostname, `.${location.hostname}`];
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0].trim();
    if (name !== "_ga" && !name.startsWith("_ga_")) return;
    hosts.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`;
    });
    document.cookie = `${name}=; Max-Age=0; path=/`;
  });
}

export async function initGoogleTags() {
  if ((!gtmId && !ga4Id) || import.meta.env.DEV || isInternalUser) return;
  onConsentChange((granted) =>
    granted ? loadGoogleTags() : stopGoogleTags(),
  );
  if (await persistenceAllowed()) loadGoogleTags();
}
