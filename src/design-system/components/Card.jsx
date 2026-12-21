import { prefersReducedMotion } from "../../lib/reducedMotion.js";
// Matches Figma's "card" component (nodeId 1918:727, componentSet "card"
// 1918:748, variant Size=Default) — real text styles "card/heading" and
// "det/heading" (64px/56px, weight 395, "Knockout 67 Full Bantamweight" —
// NOT the same Knockout cut as the big page headlines) and "card/body"/
// "det/body" (24px/32px, Ringside Narrow). This one Figma component is
// reused for the Proof stats, News/Awards items, AND the From The Inside
// Out cards (Social Media/Public Relations/DE Culture) — all three
// previously either hand-rolled their own near-identical markup or used
// the wrong Knockout cut/size, so a Figma-side edit to "card" wouldn't
// have had one obvious place in code to apply it.
//
// No gradient overlay on this component's image, on purpose: that
// treatment only applies to cards where the text sits ON TOP of the
// image (the portfolio grid) — these cards have the heading/body BELOW
// the image, a plain photo with no scrim. Added an `overlay` prop here
// briefly on a misreading of a data-only clue (a gradient value in the
// raw JSON that turned out to be Figma's own placeholder-image fill, not
// real art direction) — reverted.
//
// Internal gaps corrected from real data already pulled from a live
// instance of this exact component (get_design_context on 1715:724,
// "PR /SOCA:" group): image→copy gap is 56px, not 32px (gap-8) —
// confirmed by the "DET"/"SOCIAL"/"PR" wrapper divs' real
// `gap-[56px]`, all three matching. Heading→body gap is 32px, not 24px
// (gap-6) — confirmed by the "copy" div's real `gap-[32px]`, also
// matching across all three instances. Neither number had a comment
// tying it to real data before this; both were carried over from an
// earlier guess. Not yet re-verified against the base "card" component
// (1918:727) itself, only against these three instances of it, because
// the Figma MCP tool hit its Starter-plan rate limit mid-audit — flagging
// that explicitly rather than presenting this as fully closed out.
//
// Figma's "card" has a Size variant, and size drives BOTH the image→copy
// outer gap AND the image aspect ratio — they go together:
//   default (large, ≥ half a row: From The Inside Out 2-up) → gap-700, 55/36
//   small  (≤ a third of a row:   Proof / News-Awards 3-up) → gap-400, 6/5
// `aspect` stays available as an optional per-instance override; when omitted
// it follows the size. Written as explicit, fully-spelled-out classes (not a
// template-string class name) because Tailwind's JIT scanner needs the literal
// class text present in a source file — an interpolated `aspect-[${x}]` /
// `gap-[${n}]` wouldn't reliably get picked up.
import { memo, useRef } from "react";
import { Link } from "react-router-dom";
import {
  gsap,
  useGSAP,
  REVEAL_DURATION,
  EASE_REVEAL,
  toggleActions,
} from "../animation";
import HorizontalReveal from "./HorizontalReveal";
import Picture from "./Picture";
import TextReveal from "./TextReveal";

const aspectClasses = {
  "55/36": "aspect-[55/36]",
  "11/6": "aspect-[11/6]",
  "6/5": "aspect-[6/5]",
  "3/2": "aspect-[3/2]",
  // Home mobile crops (Figma 402 frame); the md+ half is the existing ratio.
  "11/8": "aspect-11/8 md:aspect-[3/2]",
  "7/5": "aspect-7/5 md:aspect-[11/6]",
  "11/10": "aspect-11/10 md:aspect-[6/5]",
  // The home "Fresh Out of the Box" ImageCard ratio (8/9), for case study
  // cards shown outside that strip.
  "image-card": "aspect-image-card",
};

const sizeConfig = {
  // Below md every size uses the Figma mobile card spec: 24px from image to
  // copy (Scale/300) and 20px from heading to body.
  default: { gap: "gap-300 md:gap-700", gapInner: "gap-5 md:gap-400", aspect: "55/36" },
  med: { gap: "gap-300 md:gap-400", gapInner: "gap-5 md:gap-300", aspect: "6/5" },
  small: { gap: "gap-300 md:gap-400", gapInner: "gap-5 md:gap-300", aspect: "3/2" },
};

// schema.org microdata is opt-in via these three props, all undefined by
// default — Card is shared by three sections whose content maps to three
// different (or no) schema.org properties, so the mapping can't be
// hardcoded here without mislabeling one of them:
//   - Proof's cards are arbitrary marketing stats ("$18 Billion in Retail
//     Sales") — no schema.org property fits that cleanly, so Proof passes
//     none of these and gets no microdata at all.
//   - NewsAwards' cards are real awards — passes headingItemProp="award"
//     only (Organization.award is a plain Text property, no itemType/
//     itemScope needed on the card itself).
//   - FromInsideOut's cards are real photographed examples of client work —
//     passes itemType="https://schema.org/CreativeWork" plus
//     headingItemProp="name" and imageItemProp="image".
function Card({
  src,
  alt,
  heading,
  body,
  size = "default",
  aspect,
  itemType,
  headingItemProp,
  imageItemProp,
  parallax = false,
  // Wipes the image in top-down on scroll, the same reveal as Shot and
  // MediaObject. Opt-in: most Card grids fade the whole card instead.
  // `maskDelay` staggers cards that enter together (a timeline position,
  // not a tween delay, which ScrollTrigger would ignore).
  maskReveal = false,
  maskDelay = 0,
  // Phones only: 8px (Scale/100) from heading to body instead of 20px, the
  // title-to-client gap of the home Work cards. md+ is unchanged.
  tightCopy = false,
  slug,
  to,
  onClick,
}) {
  const cfg = sizeConfig[size] ?? sizeConfig.default;
  const aspectKey = aspect ?? cfg.aspect;
  // Refs for targeting elements and overflow clipping
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const maskRef = useRef(null);

  useGSAP(
    () => {
      if (!maskReveal || !maskRef.current) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: maskRef.current,
            start: "top bottom-=100",
            end: "bottom top",
            toggleActions: toggleActions("play reverse play reverse"),
          },
        })
        .fromTo(
          maskRef.current,
          { clipPath: "inset(0% 0% 100% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: REVEAL_DURATION,
            ease: EASE_REVEAL,
          },
          maskDelay
        );
    },
    { scope: maskRef, dependencies: [maskReveal, maskDelay] }
  );

  useGSAP(
    () => {
      // A parallax has no final state worth jumping to: skipped, the image
      // just stays at its resting position.
      if (!parallax || prefersReducedMotion() || !imageRef.current || !containerRef.current) return;

      // Parallax animation
      gsap.fromTo(
        imageRef.current,
        { yPercent: -20 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom", // Starts when top of card hits bottom of viewport
            end: "bottom top",   // Ends when bottom of card leaves top of viewport
            scrub: true,         // Links animation directly to scrollbar
          },
        }
      );
    },
    { scope: containerRef, dependencies: [parallax] }
  );
  // The `variants` prop is gone. It only existed so motion could propagate a
  // parent's staggerChildren state into this component; GSAP has no
  // equivalent inheritance, so the stagger now lives entirely in the parent
  // section, which tweens these root divs as DOM nodes (see Proof.jsx /
  // NewsAwards.jsx). Card is purely presentational again — and critically,
  // it renders VISIBLE by default, so the sections that never animated it
  // (FromInsideOut) are unaffected. The animating parents set the hidden
  // start state themselves via fromTo.
  const cardContent = (
    <div
    ref={containerRef}
      className={`flex flex-col ${parallax ? "will-change-transform" : ""} ${cfg.gap}`}
      {...(itemType ? { itemScope: true, itemType } : {})}
    >
      {/* Wrapper with overflow-hidden so the scaled/moving image stays inside bounds */}
      <div
        ref={maskRef}
        className={`${aspectClasses[aspectKey] ?? aspectClasses[cfg.aspect]} w-full overflow-hidden rounded-md`}
        style={maskReveal ? { clipPath: "inset(0% 0% 100% 0%)" } : undefined}
      >
        <Picture
          ref={imageRef}
          src={src}
          alt={alt}
          className={`w-full rounded-md object-cover`}
          {...(imageItemProp ? { itemProp: imageItemProp } : {})}
        />
      </div>
      <div className={`flex flex-col ${tightCopy ? cfg.gapInner.replace("gap-5", "gap-100") : cfg.gapInner}`}>
        <h3
          className="font-stat text-fluid-lg uppercase md:text-display-card lg:text-display-h6"
          {...(headingItemProp ? { itemProp: headingItemProp } : {})}
        >
          <HorizontalReveal>{heading}</HorizontalReveal>
        </h3>
        {body && (
        <TextReveal as="p" className="font-narrow text-fluid-sm font-light md:text-2xl md:leading-8" text={body}>{body}</TextReveal>
        )}
      </div>
    </div>
  );

  const href = to ?? (slug ? `/news/${slug}` : null);

  if (href) {
    return (
      <Link to={href} className="no-underline">
        {cardContent}
      </Link>
    );
  }

  // A card that opens something (a video overlay) rather than navigating.
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="text-left">
        {cardContent}
      </button>
    );
  }

  return cardContent;
}

export default memo(Card);
