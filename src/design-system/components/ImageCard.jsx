import { memo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap, useGSAP, REVEAL_DURATION, EASE_REVEAL, toggleActions } from "../animation";
import HorizontalReveal from "../components/HorizontalReveal";
import TextReveal from "../components/TextReveal";
import Picture from "./Picture";

// 1. The top-to-bottom mask reveal. Inset 100% from the bottom hides the
// card; animating to 0% wipes it in downward.
const CARD_HIDDEN = "inset(0% 0% 100% 0%)";
const CARD_VISIBLE = "inset(0% 0% 0% 0%)";

// `decorative` marks a card that is a repeat of one already on the page —
// PortfolioGrid's carousel paints several copies of the same eight case
// studies so the strip can loop seamlessly. A repeat still has to look
// identical, so it renders the same markup, but it carries no alt text, no
// schema.org item, and is hidden from assistive tech: otherwise the page
// would announce every project two or three times and publish duplicate
// CreativeWork items in its structured data.
function ProjectCard({ title, client, src, videoSrc, startColumn2, decorative = false, className, to }) {
  const containerRef = useRef(null);
  const maskRef = useRef(null);

    const videoRef = useRef(null);
    const [isRevealed, setIsRevealed] = useState(false);

    // isRevealed gates whether the caption children RENDER at all (see note
    // 4 below), so the timeline has to report back into React state — this
    // is the one place in the migration where an animation callback still
    // drives a re-render. motion did it via onAnimationComplete(variant);
    // GSAP splits the same two cases across onComplete/onReverseComplete.
    useGSAP(
      () => {
        gsap.fromTo(
          maskRef.current,
          { clipPath: CARD_HIDDEN },
          {
            clipPath: CARD_VISIBLE,
            duration: REVEAL_DURATION,
            ease: EASE_REVEAL,
            onComplete: () => setIsRevealed(true),
            onReverseComplete: () => setIsRevealed(false),
            scrollTrigger: {
              // useInView's `amount: 0.2` meant "20% of the ELEMENT is
              // visible". The percentage in the first half of a start/end
              // string is measured against the trigger's own height, so
              // "top+=20% bottom" is that same threshold — note this is NOT
              // "top bottom-=20%", which would measure 20% of the viewport.
              //
              // The card's own box is the trigger. PortfolioGrid used to
              // override this with the section, because a pinned section
              // made every card's own position an unreliable boundary; now
              // that nothing is pinned there is no pin spacer to measure
              // against and the card's own geometry is correct again. Cards
              // sitting off the horizontal edge of a carousel still resolve
              // fine: ScrollTrigger reads vertical position only, and every
              // card in a strip shares one, so a strip reveals in lockstep.
              trigger: containerRef.current,
              start: "top+=20% bottom",
              end: "bottom-=20% top",
              toggleActions: toggleActions("play reverse play reverse"),
            },
          }
        );
      },
      { scope: containerRef }
    );

    const handleMouseEnter = () => {
        videoRef.current?.play().catch((error) => {
            console.warn("Autoplay blocked:", error);
        });
    };

    const handleMouseLeave = () => {
        if (videoSrc && videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0; // Resets video back to 0:00 frame
        }
    };
  
    // Decorative loop copies are the ones on screen half the time, so they
    // must click through too; aria-hidden + tabIndex -1 keeps them out of
    // assistive tech and the tab order.
    const Root = to ? Link : "div";

    return (
      <Root
        to={Root === Link ? to : undefined}
        tabIndex={decorative && Root === Link ? -1 : undefined}
        ref={containerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        itemScope={decorative ? undefined : true}
        itemType={decorative ? undefined : "https://schema.org/CreativeWork"}
        aria-hidden={decorative ? "true" : undefined}
        className={`relative block aspect-image-card w-full break-inside-avoid overflow-hidden rounded-md transition-all ease-in-out ${
          startColumn2 ? "break-before-column" : ""
        } ${className ?? ""}`}
      >
        {!decorative && <meta itemProp="creator" content="Davis Elen Advertising" />}
        <div
          // Aspect is 11/6 (880/480), same as From The Inside Out, per direct
          // correction — not the 55/36 (880/576) (≈1.527, noticeably narrower) this
          // had before.
          //
          // Real case studies, so each card is its own schema.org CreativeWork
          // item (title -> name, client -> about, plus a hidden creator meta —
          // true and already established elsewhere in the codebase, e.g.
          // DeLogo's alt text, not invented for this). This is a separate
          // itemScope from the page's outer Organization item in HomePage.jsx,
          // not nested inside it — that's normal; a page can contain multiple
          // independent schema.org Items.
          // 3. The mask element the timeline above drives. Its hidden state is
          // inline so it's correct on first paint, before GSAP runs.
          ref={maskRef}
          className="relative size-full overflow-hidden rounded-md"
          style={{ clipPath: CARD_HIDDEN, willChange: "clip-path" }}
        >
        {videoSrc ? (
            <video
                ref={videoRef}
                // poster={src}
                muted
                playsInline
                preload="auto"
                itemProp={decorative ? undefined : "image"}
                className={`absolute inset-0 size-full min-h-full min-w-full max-w-none object-cover`}
            >
              <source src={videoSrc.webm} type="video/webm" />
              <source src={videoSrc.mp4} type="video/mp4" />
            </video>
        ) : (
          // Picture serves the generated AVIF/WebP siblings, lazily.
          <Picture
            src={src}
            alt={decorative ? "" : `${title} — ${client} project photo`}
            itemProp={decorative ? undefined : "image"}
            className={`absolute inset-0 size-full object-cover`}
          />
        )}
        {/* Corrected per direct confirmation (I can't see the actual Figma
            component myself — no way to view it beyond what get_design_context
            returns, and that data was ambiguous enough that I misread it as
            per-card variation last time). It's ONE unified gradient across
            every card, not per-photo tuning: angled (not straight vertical),
            and — the important bit — the darkest stop sits OUTSIDE the
            visible image, so the bottom edge never actually reaches full
            solid black, only a partial shade. The raw values I'd pulled
            earlier (angles clustering ~191–199deg; a couple of end stops at
            100.3%/105.2%, i.e. already past the visible edge) partially
            supported this and I didn't weight it correctly — treated those
            as per-card noise instead of the real, consistent shape.
            195deg / 60% / 130% below are my best approximation of "angled,
            ends past 100%" — if you can read the exact angle/stop values off
            the Figma inspector, give me those and I'll use them exactly
            instead.
  
            Inline `style` instead of a Tailwind `bg-[linear-gradient(...)]`
            arbitrary class: confirmed via a real screenshot of the deployed
            site that the Tailwind-class version wasn't rendering at all on
            every single card, bright or dark — no darkening was visible
            anywhere, even on light illustrated backgrounds where it should
            have been obvious. HumanAI.jsx's grid-line background uses inline
            `style` for its own multi-layer background-image and does render
            correctly on the same deploy, which is why this moved to the
            same mechanism rather than debugging the Tailwind JIT/purge
            pipeline blind. */}
        <div
          className="chrome-gradient-adjust pointer-events-none absolute inset-0"
          style={{ backgroundImage: "linear-gradient(195deg, transparent 60%, black 130%)" }}
        />
        <div className="absolute inset-x-4 bottom-4 flex flex-col gap-100 text-neutral-0 lg:inset-x-8 lg:bottom-8 lg:gap-300">
          {/* 4. Conditionally render the text components. 
              Because this wrapper is 'absolute', deferring the render of 
              the text won't break the layout or height of the card. */}
          {isRevealed && (
            <>
              <TextReveal
                itemProp={decorative ? undefined : "name"}
                className="font-narrow text-fluid-sm font-light md:text-2xl md:leading-8"
                text={title}
                // playOnMount: the text mounts only after the card's clip-path
                // reveal finishes (isRevealed gate), so by definition the card
                // is already on screen and past its own trigger point. A
                // ScrollTrigger created at that moment has no entry left to
                // detect and initialises hidden; playing on mount sidesteps
                // the question entirely.
                playOnMount
              >
                {title}
              </TextReveal>
              <HorizontalReveal
                as="h3"
                itemProp={decorative ? undefined : "about"}
                className="font-stat text-fluid-lg uppercase leading-none md:font-display md:text-6xl lg:text-display-card"
                text={client}
                // Same reasoning as TextReveal above.
                playOnMount
              >
                {client}
              </HorizontalReveal>
            </>
          )}
        </div>
        </div>
      </Root>
    );
}

export default memo(ProjectCard);