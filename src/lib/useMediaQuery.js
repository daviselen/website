import { useCallback, useSyncExternalStore } from "react";

// Whether a CSS media query currently matches, re-rendering when it flips.
// For layout that has to be decided in JS; where CSS can do it, use a Tailwind
// breakpoint instead. Client-only app, so the server snapshot is just "no".
export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
