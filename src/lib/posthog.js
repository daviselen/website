import { onConsentChange, persistenceAllowed } from "./consent.js";

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
const posthogHost = import.meta.env.VITE_POSTHOG_HOST;
const missingVariable = !posthogKey
  ? "VITE_POSTHOG_KEY"
  : !posthogHost
    ? "VITE_POSTHOG_HOST"
    : null;
const isPostHogConfigured = !missingVariable;

if (missingVariable && import.meta.env.DEV) {
  throw new Error(
    `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`
  );
}

// Team opt-in: visiting any page with ?internal=1 once flags this browser as an
// internal user (?internal=0 clears it). The flag lives in localStorage and is
// stamped onto every event as the $internal_or_test_user person property, which
// the project's "Internal / Test users" cohort and test-account filter key on.
//
// The parameter is stripped from the address bar immediately, so a URL copied
// from it afterwards doesn't carry the flag along. This module is evaluated
// before the router is created and before the SDK loads, so the router, the
// first $pageview and PostHog's own $current_url all see the clean URL.
const INTERNAL_PARAM = "internal";
const INTERNAL_STORAGE_KEY = "de-internal-user";

function consumeInternalParam() {
  const url = new URL(window.location.href);
  const value = url.searchParams.get(INTERNAL_PARAM);
  if (value === null) return;

  try {
    if (value === "0") localStorage.removeItem(INTERNAL_STORAGE_KEY);
    else localStorage.setItem(INTERNAL_STORAGE_KEY, "1");
  } catch {
    // Storage blocked (private mode, site data off): the flag just won't stick.
  }

  url.searchParams.delete(INTERNAL_PARAM);
  // Keep history.state: React Router keeps its location key in it.
  window.history.replaceState(
    window.history.state,
    "",
    url.pathname + url.search + url.hash,
  );
}

function readInternalFlag() {
  try {
    return localStorage.getItem(INTERNAL_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

consumeInternalParam();
// The dev deploy is only ever visited by the team.
export const isInternalUser =
  readInternalFlag() || window.location.hostname === "dev.daviselen.com";

// posthog-js is ~340 KB raw (~108 KB gzip), about half of the entry bundle, and
// nothing on screen depends on it. So it is not imported statically: this
// module is a facade with the same capture/captureException/logger surface,
// which queues calls until loadPostHog() has pulled the real SDK in after the
// page's own load event. Call sites keep importing `posthog` from here.
let client = null;
let queue = [];

const call = (fn) => {
  if (client) fn(client);
  else queue.push(fn);
};

const posthog = {
  capture: (...args) => call((c) => c.capture(...args)),
  // Null until the SDK has loaded (or if it never does, e.g. ad blockers).
  distinctId: () => client?.get_distinct_id() ?? null,
  captureException: (...args) => call((c) => c.captureException(...args)),
  logger: {
    info: (...args) => call((c) => c.logger.info(...args)),
    error: (...args) => call((c) => c.logger.error(...args)),
  },
};

// posthog-js's own unhandled-error hooks only exist once it has initialised, so
// errors thrown before then would be lost. Until the client is up, listen for
// them here and replay them through captureException afterwards. Capped so a
// render loop can't grow the buffer without bound.
const EARLY_ERROR_LIMIT = 10;
const toError = (value) =>
  value instanceof Error ? value : new Error(String(value));

function bufferEarlyErrors() {
  const onError = (event) =>
    posthog.captureException(event.error ?? new Error(event.message));
  const onRejection = (event) => posthog.captureException(toError(event.reason));
  let count = 0;
  const guard = (handler) => (event) => {
    if (client || count++ >= EARLY_ERROR_LIMIT) return;
    handler(event);
  };
  window.addEventListener("error", guard(onError));
  window.addEventListener("unhandledrejection", guard(onRejection));
}

async function loadPostHog() {
  const [{ default: sdk }, persist] = await Promise.all([
    import("posthog-js"),
    persistenceAllowed(),
  ]);
  sdk.init(posthogKey, {
    api_host: posthogHost,
    ui_host: "https://us.posthog.com",
    persistence: persist ? "localStorage+cookie" : "memory",
    defaults: "2026-05-30",
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false,
    },
    // shortcut: drops the browser's benign ResizeObserver warning by message, revisit if real ResizeObserver errors need tracking
    before_send: (event) => {
      if (
        event?.event === "$exception" &&
        JSON.stringify(event.properties?.$exception_list).includes(
          "ResizeObserver loop completed",
        )
      )
        return null;
      // Set here rather than after init so it rides on the very first
      // $pageview too.
      if (isInternalUser && event)
        event.$set = { ...event.$set, $internal_or_test_user: true };
      return event;
    },
    logs: {
      serviceName: "davis-elen-website",
      environment: import.meta.env.MODE,
    },
  });
  client = sdk;
  // A choice made after init (banner, or the footer link later) switches
  // storage in place; declining also drops the stored ID and starts a fresh
  // anonymous one.
  onConsentChange((granted) => {
    sdk.set_config({ persistence: granted ? "localStorage+cookie" : "memory" });
    if (!granted) sdk.reset();
  });
  const pending = queue;
  queue = [];
  pending.forEach((fn) => fn(sdk));
}

// Starts the SDK once the page has finished loading and the main thread has
// gone idle, so the download and init stay out of first paint and out of the
// preloader's way. The timeout bounds the wait on a busy main thread; it is
// short because everything PostHog measures (pageview, replay, clicks) starts
// at init, so each second of delay is a second of visitors it can't see.
export function initPostHogWhenIdle() {
  if (!isPostHogConfigured) return;
  bufferEarlyErrors();
  const start = () => {
    const run = () => loadPostHog().catch(() => {});
    if ("requestIdleCallback" in window)
      window.requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 1);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

export { isPostHogConfigured };
export default posthog;
