"use client";

import { useEffect, useRef, useState } from "react";
import {
  SITE_VIEWS_EVENT,
  SITE_VIEW_WINDOWS,
  countBetween,
  formatSiteViews,
  mergeSiteViewCounts,
  parseSiteViewCounts,
  type SiteViewCounts,
} from "@/lib/site-views";

const ROTATE_INTERVAL_MS = 3200;
const COUNT_DURATION_MS = 650;

export default function SiteViewsBadge() {
  const [stats, setStats] = useState<SiteViewCounts | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canRotate, setCanRotate] = useState(true);
  const [displayCount, setDisplayCount] = useState<number | null>(null);
  const displayRef = useRef<number | null>(null);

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

  const current = SITE_VIEW_WINDOWS[index];
  const target = stats ? stats[current.key] : null;

  useEffect(() => {
    if (target === null) return;
    const reduceMotion = !canRotate
      || (typeof window !== "undefined"
        && typeof window.matchMedia === "function"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const from = displayRef.current ?? 0;
    if (reduceMotion || from === target) {
      displayRef.current = target;
      setDisplayCount(target);
      return;
    }

    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_DURATION_MS);
      const value = countBetween(from, target, progress);
      displayRef.current = value;
      setDisplayCount(value);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        displayRef.current = target;
        setDisplayCount(target);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, canRotate]);

  const summary = SITE_VIEW_WINDOWS
    .map((window) => `${window.label} views ${stats ? formatSiteViews(stats[window.key]) : "loading"}`)
    .join(", ");
  const label = summary;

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
      <span className="tb-home-site-views-dot" aria-hidden="true" />
      <span className="tb-home-site-views-window-clip" aria-hidden="true">
        <span key={current.key} className="tb-home-site-views-window">
          {current.label} views
        </span>
      </span>
      <strong className="tb-home-site-views-count" data-testid="site-views-count" aria-hidden="true">
        {displayCount === null ? "—" : formatSiteViews(displayCount)}
      </strong>
    </span>
  );
}
