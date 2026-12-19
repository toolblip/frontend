"use client";

import { useEffect, useState } from "react";
import {
  SITE_VIEWS_EVENT,
  SITE_VIEW_WINDOWS,
  formatSiteViews,
  mergeSiteViewCounts,
  parseSiteViewCounts,
  type SiteViewCounts,
} from "@/lib/site-views";

const ROTATE_INTERVAL_MS = 3200;

export default function SiteViewsBadge() {
  const [stats, setStats] = useState<SiteViewCounts | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canRotate, setCanRotate] = useState(true);

  useEffect(() => {
    let active = true;

    const apply = (incoming: SiteViewCounts | null) => {
      if (!active || !incoming) return;
      setStats((current) => mergeSiteViewCounts(current, incoming));
    };

    fetch("/api/site/views", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      credentials: "omit",
    })
      .then(async (res) => (res.ok ? res.json() : null))
      .then((payload) => apply(parseSiteViewCounts(payload)))
      .catch(() => {});

    const onSiteView = (event: Event) => {
      apply(parseSiteViewCounts((event as CustomEvent).detail));
    };
    window.addEventListener(SITE_VIEWS_EVENT, onSiteView);

    return () => {
      active = false;
      window.removeEventListener(SITE_VIEWS_EVENT, onSiteView);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCanRotate(!media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!canRotate || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % SITE_VIEW_WINDOWS.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canRotate, paused]);

  const frames = SITE_VIEW_WINDOWS.map((window) => ({
    ...window,
    count: stats ? stats[window.key] : null,
  }));
  const current = frames[index];
  const summary = frames
    .map((frame) => `${frame.label} ${frame.count === null ? "loading" : formatSiteViews(frame.count)}`)
    .join(", ");
  const label = `Site views: ${summary}`;

  return (
    <span
      className="tb-home-site-views"
      data-testid="site-views-badge"
      data-window={current.key}
      aria-label={label}
      title={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="tb-home-site-views-orbit" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" opacity="0.2" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      </span>
      <span className="tb-home-site-views-static">Site views</span>
      <span className="tb-home-site-views-ticker" aria-hidden="true">
        <span
          className="tb-home-site-views-track"
          style={{ transform: `translateY(-${(index * 100) / frames.length}%)` }}
        >
          {frames.map((frame) => (
            <span key={frame.key} className="tb-home-site-views-frame">
              <span className="tb-home-site-views-window">{frame.label}</span>
              <strong className="tb-home-site-views-count" data-testid={`site-views-count-${frame.key}`}>
                {frame.count === null ? "—" : formatSiteViews(frame.count)}
              </strong>
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
