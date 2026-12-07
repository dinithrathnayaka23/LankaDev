"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/**
 * Renders `data-hydrated="false"` in the server HTML and `"true"` once React has hydrated the page.
 * End-to-end tests wait for it before checking for hydration errors or typing.
 */
export function HydrationMarker() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return <span hidden data-hydrated={hydrated} />;
}
