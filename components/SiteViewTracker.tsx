"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { SITE_VIEWS_EVENT, parseSiteViews, shouldTrackSiteView } from "@/lib/site-views";

export default function SiteViewTracker() {
  const pathname = usePathname();
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    if (!shouldTrackSiteView(pathname) || lastTracked.current === pathname) return;
    lastTracked.current = pathname;

    fetch("/api/site/views", {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "omit",
      keepalive: true,
    })
      .then(async (res) => (res.ok ? res.json() : null))
      .then((payload) => {
        const views = parseSiteViews(payload);
        if (views !== null) {
          window.dispatchEvent(new CustomEvent(SITE_VIEWS_EVENT, { detail: { views } }));
        }
      })
      .catch(() => {
        // The total view counter must never interrupt page rendering.
      });
  }, [pathname]);

  return null;
}
