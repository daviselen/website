// DE Tuesdays posters, migrated from the WordPress page (daviselen.com/de-tuesdays).
// Newest first: the old page listed them oldest-first, with the five 2024–25
// posters out of date order at the top. Reordering is a matter of editing this
// array; DeTuesdays.jsx renders it as-is.
//
// `title` and `date` were read off the posters themselves. `date` is month and
// year only: some of the old page's alt text carried full dates that fall on
// the wrong weekday (08/13/2025 and 09/20/2025 are a Wednesday and a
// Saturday), so the day is left out rather than repeated.
// `width` and `height` are the files' pixel size, so each <img> reserves its
// box before it loads.
export const DE_TUESDAYS_POSTERS = [
  {
    src: "/images/de-tuesdays/2026-04-ai-briefing.jpg",
    title: "The AI Briefing",
    date: "April 2026",
    width: 792,
    height: 1224,
  },
  {
    src: "/images/de-tuesdays/2026-03-level-up.jpg",
    title: "Level Up with Marcos",
    date: "March 2026",
    width: 792,
    height: 1224,
  },
  {
    src: "/images/de-tuesdays/2026-02-checklist.jpg",
    title: "The 2026 Checklist",
    date: "February 2026",
    width: 792,
    height: 1224,
  },
  {
    src: "/images/de-tuesdays/2026-01-mintel-predictions.jpg",
    title: "Mintel’s Global Predictions ’26",
    date: "January 2026",
    width: 792,
    height: 1224,
  },
  {
    src: "/images/de-tuesdays/2025-11-give-thanks.jpg",
    title: "Give Thanks",
    date: "November 2025",
    width: 518,
    height: 800,
  },
  {
    src: "/images/de-tuesdays/2025-10-costume-contest.jpg",
    title: "Costume Contest",
    date: "October 2025",
    width: 1280,
    height: 1915,
  },
  {
    src: "/images/de-tuesdays/2025-09-future-forward.jpg",
    title: "Future Forward & the New Video Landscape",
    date: "September 2025",
    width: 1280,
    height: 1914,
  },
  {
    src: "/images/de-tuesdays/2025-08-what-makes-you-tick.jpg",
    title: "What Makes You Tick?",
    date: "August 2025",
    width: 1280,
    height: 1914,
  },
  {
    src: "/images/de-tuesdays/2025-07-conjuring-a-good-story.jpg",
    title: "Conjuring a Good Story",
    date: "July 2025",
    width: 792,
    height: 1224,
  },
  {
    src: "/images/de-tuesdays/2025-06-health-is-wealth.jpg",
    title: "Health Is Wealth",
    date: "June 2025",
    width: 691,
    height: 1069,
  },
  {
    src: "/images/de-tuesdays/2025-01-media-landscape.jpg",
    title: "Media Landscape 2025 and Beyond",
    date: "January 2025",
    width: 691,
    height: 1069,
  },
  {
    src: "/images/de-tuesdays/2024-12-holiday.jpg",
    title: "DE Holiday",
    date: "December 2024",
    width: 691,
    height: 1069,
  },
  {
    src: "/images/de-tuesdays/2024-11-potluck.jpg",
    title: "DE Potluck",
    date: "November 2024",
    width: 691,
    height: 1069,
  },
  {
    src: "/images/de-tuesdays/2024-10-halloween-breakfast.jpg",
    title: "Halloween Breakfast",
    date: "October 2024",
    width: 691,
    height: 1069,
  },
];
