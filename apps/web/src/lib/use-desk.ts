import { useSyncExternalStore } from "react"

// The same width as --breakpoint-desk (70rem) in index.css.
const DESK = "(min-width: 70rem)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESK)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * True on the desktop layout. For the few places where the order of the page
 * itself changes (not only its look), so that keyboard and screen readers
 * follow the same order as the eye.
 */
export function useDesk() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(DESK).matches, () => true)
}
