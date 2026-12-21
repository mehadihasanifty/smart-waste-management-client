"use client";

import { useLayoutEffect } from "react";

/** Keep a browser reload from restoring a stale scroll position at the footer. */
export function ScrollResetAfterReload() {
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type !== "reload") return;

    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  return null;
}
