export const SITE_VIEWS_EVENT = "toolblip:site-views";

export const SITE_VIEW_WINDOWS = [
  { key: "views_30d", label: "30 days" },
  { key: "views_90d", label: "90 days" },
  { key: "views_365d", label: "365 days" },
  { key: "views", label: "Lifetime" },
] as const;

export type SiteViewWindowKey = (typeof SITE_VIEW_WINDOWS)[number]["key"];

export type SiteViewCounts = {
  views: number;
  views_30d: number;
  views_90d: number;
  views_365d: number;
};

const SKIP_PREFIXES = [
  "/admin",
  "/dashboard",
  "/account",
  "/login",
  "/signup",
  "/auth",
  "/setup-passkey",
  "/verify-email",
  "/reset-password",
  "/api",
];

export function shouldTrackSiteView(pathname: string | null | undefined): pathname is string {
  if (!pathname) return false;
  return !SKIP_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function formatSiteViews(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
  return new Intl.NumberFormat("en-US").format(safe);
}

/** Ease-out count interpolation used when the visible window or live total changes. */
export function countBetween(from: number, to: number, progress: number): number {
  const t = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const eased = 1 - Math.pow(1 - t, 3);
  return Math.round(from + (to - from) * eased);
}

function countValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.trunc(value) : null;
}

export function parseSiteViewCounts(payload: unknown): SiteViewCounts | null {
  if (!payload || typeof payload !== "object") return null;
  const container = (payload as { data?: unknown }).data;
  const source = container && typeof container === "object" ? container : payload;
  const raw = source as Record<string, unknown>;
  const views = countValue(raw.views);
  if (views === null) return null;

  return {
    views,
    views_30d: countValue(raw.views_30d) ?? views,
    views_90d: countValue(raw.views_90d) ?? views,
    views_365d: countValue(raw.views_365d) ?? views,
  };
}

export function mergeSiteViewCounts(current: SiteViewCounts | null, incoming: SiteViewCounts): SiteViewCounts {
  if (!current) return incoming;
  return {
    views: Math.max(current.views, incoming.views),
    views_30d: Math.max(current.views_30d, incoming.views_30d),
    views_90d: Math.max(current.views_90d, incoming.views_90d),
    views_365d: Math.max(current.views_365d, incoming.views_365d),
  };
}
