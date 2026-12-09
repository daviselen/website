import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  EASE_REVEAL,
  REVEAL_DURATION,
  gsap,
  useGSAP,
} from "../design-system/animation.js";
import Button from "../design-system/components/Button.jsx";
import { prefersReducedMotion } from "../lib/reducedMotion.js";
import { setConsent, useConsent } from "../lib/consent.js";

// Opt-in analytics consent, shown only where /api/region says it's required
// (EEA, UK, Switzerland; see lib/consent.js). Same panel as the nav drawer
// (surface-alt / Neutral-100 in light, rounded-md). No Figma frame exists for
// this, so it is built from existing tokens and the shared Button. It is a
// plain region, not a modal: the page stays usable while it is open. Lives
// outside #smooth-content because it is position: fixed.
export default function ConsentBanner({ ready }) {
  const { region, choice, reopened } = useConsent();
  const panelRef = useRef(null);
  const visible =
    ready && region === "required" && (choice === null || reopened);

  useGSAP(
    () => {
      if (!visible || !panelRef.current || prefersReducedMotion()) return;
      gsap.from(panelRef.current, {
        y: 24,
        opacity: 0,
        duration: REVEAL_DURATION,
        ease: EASE_REVEAL,
      });
    },
    { dependencies: [visible], scope: panelRef },
  );

  if (!visible) return null;

  return (
    <section
      ref={panelRef}
      aria-label="Cookie consent"
      className="fixed inset-x-200 bottom-200 z-40 flex max-w-sm flex-col gap-300 rounded-md bg-surface-alt p-300 font-narrow font-light text-neutral-0 light:bg-neutral-100 light:text-neutral-1000 md:inset-x-auto md:bottom-400 md:right-400 md:p-400"
    >
      <p className="text-fluid-sm md:text-small">
        We use cookies to see how visitors use this site and to recognise return
        visits. Analytics only, no advertising.{" "}
        <Link
          to="/privacy-policy"
          className="underline hover:text-primary-300 light:hover:text-primary-800"
        >
          Privacy Policy
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-200">
        <Button
          size="compact"
          onClick={() => setConsent("denied")}
        >
          Decline
        </Button>
        <Button
          variant="solid"
          size="compact"
          onClick={() => setConsent("granted")}
        >
          Accept
        </Button>
      </div>
    </section>
  );
}
