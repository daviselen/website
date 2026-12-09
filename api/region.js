import { geolocation } from "@vercel/functions";
import { captureServerException } from "./posthog.js";

// Visitors from these places must opt in before analytics sets a persistent ID
// (cookie or localStorage). EU 27 + EEA (IS, LI, NO) + UK + Switzerland.
const CONSENT_REQUIRED = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
]);

// "unknown" (no country) gets neither tracking nor a banner: the failure mode
// is less tracking, never unconsented tracking.
export function GET(request) {
  try {
    const { country } = geolocation(request);
    const consent = !country
      ? "unknown"
      : CONSENT_REQUIRED.has(country)
        ? "required"
        : "not-required";
    return Response.json(
      { consent },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return captureServerException(error).then(() =>
      Response.json({ consent: "unknown" }, { status: 500 }),
    );
  }
}
