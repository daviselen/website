import PageHead from "../components/PageHead";
import MastheadImage from "../design-system/components/MastheadImage";
import TextReveal from "../design-system/components/TextReveal";
import HeadingReveal from "../design-system/components/HeadingReveal";
import Picture from "../design-system/components/Picture";
import { useOverlay } from "../design-system/components/Overlay";
import { DE_TUESDAYS_POSTERS } from "../data/deTuesdays.js";

const PATH = "/de-tuesdays";
const TITLE = "DE Tuesdays | Davis Elen";
const DESCRIPTION =
  "DE Tuesdays is Davis Elen’s monthly agency-wide get-together: guest speakers, lunch and a break to mingle with colleagues. Browse the posters.";
const SHARE_IMAGE = "/images/de-tuesdays/masthead.jpg";

const INTRO =
  "What does a horror film screenwriter and a media maven have in common? Both have been featured speakers at “DE Tuesdays,” a monthly agency-wide get together where the only rule is there are no rules. It’s just a fun opportunity to maybe learn a thing or two about a discipline entirely different from our own. It’s also a welcome chance to take a break and mix and mingle with fellow co-workers we may not see on a daily basis.";

// Poster tile: the poster is the button, so the whole image opens the viewer.
// The grid cell is a fixed 11:17 box (the posters are tabloid-sized) and the
// image covers it, so a row stays level even where a poster was exported at a
// slightly different ratio.
function Poster({ poster, onOpen }) {
  const { src, title, date, width, height } = poster;

  return (
    <li>
      <figure className="flex flex-col gap-200">
        <button
          type="button"
          onClick={() => onOpen(poster)}
          aria-label={`View larger: ${title}, ${date}`}
          className="group block overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-300 light:focus-visible:outline-primary-700"
        >
          <Picture
            src={src}
            alt={`DE Tuesday poster for “${title}”, ${date}`}
            width={width}
            height={height}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="aspect-poster w-full object-cover transition-transform duration-500 group-hover:scale-105 reduced-motion:transition-none reduced-motion:group-hover:scale-100"
          />
        </button>
        <figcaption className="flex flex-col gap-100 text-fluid-sm leading-snug md:text-base md:leading-snug">
          <span>{title}</span>
          <span className="opacity-60">{date}</span>
        </figcaption>
      </figure>
    </li>
  );
}

// NavBar and Footer come from Layout.jsx, which also supplies the top padding
// that clears the fixed header.
export default function DeTuesdays() {
  const { openOverlay } = useOverlay();

  // The viewer is the site's one shared Overlay (Layout mounts it), so Escape,
  // focus return and the scroll lock come with it. Posters are portrait, so
  // the image is fitted to the panel's height instead of stretched.
  const openPoster = ({ src, title, date }) =>
    openOverlay({
      title: `${title}, ${date}`,
      content: (
        <Picture
          src={src}
          alt={`DE Tuesday poster for “${title}”, ${date}`}
          loading="eager"
          sizes="(min-width: 768px) 600px, 90vw"
          className="size-full rounded-md object-contain"
        />
      ),
    });

  return (
    <main className="flex min-h-screen flex-col gap-0 bg-surface-default pb-1000 font-narrow font-light text-neutral-0 light:bg-neutral-0 light:text-neutral-1000 lg:pb-1800">
      <PageHead
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        image={SHARE_IMAGE}
      />

      <section id="top">
        <MastheadImage
          src="/images/de-tuesdays/masthead.jpg"
          alt="DE Tuesdays: yummy eats, socializing, fun events, lunch and learn. Live in office, 865 S. Figueroa St, 12th floor, Los Angeles."
        />
        <div className="grid grid-cols-1 gap-600 px-300 lg:grid-cols-12 lg:gap-800 lg:gap-x-8 lg:px-8">
          <HeadingReveal
            as="h1"
            text="DE Tuesdays"
            className="font-display text-fluid-2xl uppercase leading-none md:text-8xl lg:col-span-6 xl:text-display-h2"
          />
          <TextReveal
            className="text-fluid-sm md:text-xl lg:col-span-5 lg:col-start-8 lg:self-start lg:text-pre-title"
            text={INTRO}
          />
        </div>
      </section>

      <section
        id="posters"
        className="mt-1000 flex flex-col gap-600 px-300 md:mt-3000 lg:gap-1000 lg:px-8"
      >
        <HeadingReveal
          as="h2"
          text="Past events"
          className="font-display text-fluid-2xl uppercase leading-none md:text-7xl lg:text-display-h3"
        />
        <ul className="grid grid-cols-2 gap-x-300 gap-y-600 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-400 lg:gap-y-800">
          {DE_TUESDAYS_POSTERS.map((poster) => (
            <Poster key={poster.src} poster={poster} onOpen={openPoster} />
          ))}
        </ul>
      </section>
    </main>
  );
}
