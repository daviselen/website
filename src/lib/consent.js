import { useSyncExternalStore } from "react";

// Analytics consent. /api/region says where the visitor is:
//   "not-required"  analytics may use persistent IDs (return-visit tracking)
//   "required"      EEA/UK/CH: persistent IDs only after the visitor accepts
//   "unknown"       lookup failed or no country: never persistent, no banner
// The stored choice is plain localStorage; remembering a consent choice is
// strictly necessary storage, so it needs no consent itself.
const STORAGE_KEY = "de-consent";

function readChoice() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

let state = { region: "pending", choice: readChoice(), reopened: false };
const listeners = new Set();
const listenersChanged = () => listeners.forEach((l) => l());
const update = (patch) => {
  state = { ...state, ...patch };
  listenersChanged();
};

let regionLookup = null;
// One request, shared by every caller (PostHog, GA, the banner).
export function getRegion() {
  regionLookup ??= fetch("/api/region", { signal: AbortSignal.timeout(3000) })
    .then((res) => (res.ok ? res.json() : null))
    .then((body) =>
      body?.consent === "required" || body?.consent === "not-required"
        ? body.consent
        : "unknown",
    )
    .catch(() => "unknown")
    .then((region) => {
      update({ region });
      return region;
    });
  return regionLookup;
}

// Whether persistent analytics IDs are allowed for this visitor right now.
export async function persistenceAllowed() {
  const region = await getRegion();
  if (region === "not-required") return true;
  return region === "required" && state.choice === "granted";
}

const changeHandlers = new Set();
// Called after every Accept/Decline. Analytics modules use it to switch on
// or off without a reload.
export const onConsentChange = (fn) => changeHandlers.add(fn);

export function setConsent(choice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage blocked: the choice applies to this page view only.
  }
  update({ choice, reopened: false });
  changeHandlers.forEach((fn) => fn(choice === "granted"));
}

export const reopenBanner = () => update({ reopened: true });

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useConsent = () =>
  useSyncExternalStore(subscribe, () => state, () => state);
