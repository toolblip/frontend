export const SITE_VIEWS_EVENT = "toolblip:site-views";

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

export function parseSiteViews(payload: unknown): number | null {
  if (!payload || typeof payload !== "object") return null;
  const direct = (payload as { views?: unknown }).views;
  const data = (payload as { data?: unknown }).data;
  const nested = data && typeof data === "object" ? (data as { views?: unknown }).views : undefined;
  const raw = direct ?? nested;
  return typeof raw === "number" && Number.isFinite(raw) && raw >= 0 ? Math.trunc(raw) : null;
}
