import { useRef } from "react";
import PageHead, { absoluteUrl } from "../components/PageHead.jsx";
import { ORGANIZATION } from "../data/site.js";
import { useStaggerReveal } from "../design-system/animation.js";
import MastheadImage from "../design-system/components/MastheadImage";
import SplitIntro from "../design-system/components/SplitIntro";
import Card from "../design-system/components/Card.jsx";

// Card images are placeholders in Figma (3943:970) — swap for real art later.
const pillars = [
  {
    heading: "Modern Storytelling & Digital Strategy",
    body: "In partnership with our social team, we pair original creative and production with integrated organic and paid social strategies—spotlighted through brand narratives, client stories, and the real people behind them—to maintain an active, authentic dialogue with consumers every day.",
    src: "/images/public-relations-digital-strategy.jpg",
    alt: "Modern Storytelling & Digital Strategy",
  },
  {
    heading: "Influencer & High-Impact Partnerships",
    body: "We build instant third-party credibility and brand ambassadorship through strategic alignment with influential creators, pop culture and gaming figures, top-tier celebrities, and collegiate and professional athletes.",
    src: "/images/public-relations-influencer.jpg",
    alt: "Influencer & High-Impact Partnerships",
  },
  {
    heading: "Multicultural & Purpose-Driven Engagement",
    body: "We foster deep, meaningful connections through dedicated nonprofit partnerships, impactful activations, and authentic, culturally relevant content and experiences that celebrate diverse communities—including African American, Asian, Hispanic, and LGBTQ+ segments—across the U.S. and around the globe.",
    src: "/images/public-relations-multicultural.jpg",
    alt: "Multicultural & Purpose-Driven Engagement",
  },
].map((pillar) => ({
  ...pillar,
  image: absoluteUrl(pillar.src),
}));

const PATH = "/work/public-relations";
const TITLE = "Consumer PR & Brand Management | Davis Elen";
const DESCRIPTION =
  "Davis Elen pairs a traditional PR foundation with modern, digital-first storytelling: media relations, crisis management, influencer partnerships and purpose-driven engagement.";
const SHARE_IMAGE = "/images/social-media-masthead.jpg";

// schema.org Service: what we offer, with the three pillars as its offers.
const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Consumer PR & Brand Management",
  serviceType: "Public relations",
  description: DESCRIPTION,
  url: absoluteUrl(PATH),
  image: absoluteUrl(SHARE_IMAGE),
  provider: ORGANIZATION,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Consumer PR & Brand Management",
    itemListElement: pillars.map(({ heading, body }) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: heading, description: body },
    })),
  },
};

export default function PublicRelations() {
  const gridRef = useRef(null);
  useStaggerReveal(gridRef, { amount: 0.333 });

  return (
    <main className="flex min-h-screen flex-col gap-0 bg-surface-default pb-3000 font-narrow font-light text-neutral-0 light:bg-neutral-0 light:text-neutral-1000">
      <PageHead
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        image={SHARE_IMAGE}
        jsonLd={JSON_LD}
      />
      <section id="top">
        <MastheadImage
          src="/images/public-relations-masthead.jpg"
          alt="Consumer PR & Brand Management"
          title={`Consumer\nPR & Brand\nManagement`}
        />
        <div className="px-300 lg:px-8">
          <SplitIntro
            gridClassName="lg:grid lg:grid-cols-12 lg:gap-400"
            leftClassName="lg:pr-300 lg:col-span-6 lg:col-start-1"
            rightClassName="lg:pr-600 lg:col-span-6 lg:col-start-7"
            left="Public relations isn't just about making headlines—it's about shifting perceptions and driving brand affinity where it actually counts. At Davis Elen, our PR and brand communications strategies bridge the gap between a rock-solid traditional foundation and the forefront of modern, digital-first storytelling."
            right="We deliver the full spectrum of traditional PR—from media relations, crisis management, and government relations to community, stakeholder, and nonprofit engagement. Yet our real edge lies in how we activate modern PR across digital communication platforms. Working seamlessly alongside our social media team, we develop compelling content and digital strategies designed to sway fence-sitters, amplify your truest advocates, and cut through the noise."
          />
        </div>
      </section>
      <section id="pillars" className="w-full px-300 pt-1000 text-left md:pt-3000 lg:px-8">
        <div ref={gridRef} className="grid items-start gap-1000 md:grid-cols-3 lg:gap-8">
          {pillars.map((pillar) => (
            <Card key={pillar.heading} {...pillar} size="med" />
          ))}
        </div>
      </section>
    </main>
  );
}
