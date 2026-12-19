"use client";

import { useEffect, useState } from "react";
import { SITE_VIEWS_EVENT, formatSiteViews, parseSiteViews } from "@/lib/site-views";

export default function SiteViewsBadge() {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/site/views", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      credentials: "omit",
    })
      .then(async (res) => (res.ok ? res.json() : null))
      .then((payload) => {
        const incoming = parseSiteViews(payload);
        if (active && incoming !== null) {
          setViews((current) => (current === null ? incoming : Math.max(current, incoming)));
        }
      })
      .catch(() => {});

    const onSiteView = (event: Event) => {
      const incoming = parseSiteViews((event as CustomEvent).detail);
      if (incoming !== null) {
        setViews((current) => (current === null ? incoming : Math.max(current, incoming)));
      }
    };
    window.addEventListener(SITE_VIEWS_EVENT, onSiteView);

    return () => {
      active = false;
      window.removeEventListener(SITE_VIEWS_EVENT, onSiteView);
    };
  }, []);

  const label = views === null ? "Total site views" : `Total site views ${formatSiteViews(views)}`;

  return (
    <span
      className="tb-home-site-views"
      data-testid="site-views-badge"
      aria-label={label}
      title={label}
    >
      <span className="tb-home-site-views-orbit" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" opacity="0.2" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      </span>
      <span className="tb-home-site-views-label">Total site views</span>
      <strong className="tb-home-site-views-count" data-testid="site-views-count">
        {views === null ? "—" : formatSiteViews(views)}
      </strong>
    </span>
  );
}
