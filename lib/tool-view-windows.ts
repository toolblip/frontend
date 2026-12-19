export type ToolViewWindowKey = 'views_365d' | 'views_180d' | 'views_90d' | 'views_30d';

export type ToolViewWindow = {
  key: ToolViewWindowKey;
  days: 365 | 180 | 90 | 30;
};

export type ToolViewCounts = Partial<Record<ToolViewWindowKey, number>> & {
  views?: number;
};

export const TOOL_VIEW_WINDOWS: readonly ToolViewWindow[] = [
  { key: 'views_365d', days: 365 },
  { key: 'views_180d', days: 180 },
  { key: 'views_90d', days: 90 },
  { key: 'views_30d', days: 30 },
];

export function formatViewCount(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
  return new Intl.NumberFormat("en", { notation: safe >= 10000 ? "compact" : "standard" }).format(safe);
}

/**
 * Window counts come from the API as `views_365d`, `views_180d`, `views_90d`
 * and `views_30d`. If an older API response only has the lifetime `views`
 * field, fall back to it so the badge never shows an empty window.
 */
export function viewWindowCount(stats: ToolViewCounts, key: ToolViewWindowKey) {
  const windowValue = stats[key];
  const value = typeof windowValue === 'number' && Number.isFinite(windowValue)
    ? windowValue
    : stats.views ?? 0;
  return Math.max(0, Math.trunc(Number.isFinite(value) ? value : 0));
}
