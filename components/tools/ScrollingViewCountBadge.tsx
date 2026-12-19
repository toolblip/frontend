"use client";

import { useEffect, useState } from "react";
import {
  TOOL_VIEW_WINDOWS,
  formatViewCount,
  viewWindowCount,
  type ToolViewCounts,
} from "@/lib/tool-view-windows";

const ROTATE_INTERVAL_MS = 3200;

type ScrollingViewCountBadgeProps = {
  stats: ToolViewCounts;
};

function EyeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default function ScrollingViewCountBadge({ stats }: ScrollingViewCountBadgeProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canRotate, setCanRotate] = useState(true);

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
      setIndex((current) => (current + 1) % TOOL_VIEW_WINDOWS.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canRotate, paused]);

  const frames = TOOL_VIEW_WINDOWS.map((window) => ({
    ...window,
    count: viewWindowCount(stats, window.key),
  }));
  const current = frames[index];
  const summary = frames
    .map((frame) => `${frame.days} day views ${formatViewCount(frame.count)}`)
    .join(", ");

  return (
    <span
      data-testid="tool-view-count"
      data-window={current.key}
      className="inline-flex items-center gap-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 shadow-sm dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300"
      aria-label={`Views ${formatViewCount(current.count)} in the last ${current.days} days (${summary})`}
      title={summary}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <EyeIcon className="h-4 w-4 shrink-0" />
      <span className="relative inline-flex h-5 w-[5.5rem] shrink-0 overflow-hidden" aria-hidden="true">
        <span
          className="tb-view-count-track flex h-20 flex-col motion-reduce:transition-none"
          style={{ transform: `translateY(-${(index * 100) / frames.length}%)` }}
        >
          {frames.map((frame) => (
            <span key={frame.key} className="flex h-5 shrink-0 items-center gap-1 whitespace-nowrap leading-5">
              <span className="text-xs font-semibold tracking-wide text-gray-500 dark:text-gray-400">{frame.days}d</span>
              <span className="font-bold text-gray-800 dark:text-gray-100">{formatViewCount(frame.count)}</span>
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
