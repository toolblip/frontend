import { expect, test } from "vitest";
import {
  SITE_VIEW_WINDOWS,
  countBetween,
  formatSiteViews,
  mergeSiteViewCounts,
  parseSiteViewCounts,
  shouldTrackSiteView,
} from "./site-views";

test("site view windows scroll from 30 days through lifetime", () => {
  expect(SITE_VIEW_WINDOWS.map((window) => window.key)).toEqual([
    "views_30d",
    "views_90d",
    "views_365d",
    "views",
  ]);
  expect(SITE_VIEW_WINDOWS.map((window) => window.label)).toEqual([
    "30 days",
    "90 days",
    "365 days",
    "Lifetime",
  ]);
});

test("site view tracking runs on public pages and skips private or auth routes", () => {
  expect(shouldTrackSiteView("/")).toBe(true);
  expect(shouldTrackSiteView("/tools/json-formatter")).toBe(true);
  expect(shouldTrackSiteView("/tools/images/image-cropper")).toBe(true);
  expect(shouldTrackSiteView("/blog/some-post")).toBe(true);
  expect(shouldTrackSiteView("/admin")).toBe(false);
  expect(shouldTrackSiteView("/admin/sponsors")).toBe(false);
  expect(shouldTrackSiteView("/dashboard/security")).toBe(false);
  expect(shouldTrackSiteView("/login")).toBe(false);
  expect(shouldTrackSiteView("/signup/email")).toBe(false);
  expect(shouldTrackSiteView("/auth/magic")).toBe(false);
  expect(shouldTrackSiteView("/api/site/views")).toBe(false);
  expect(shouldTrackSiteView("")).toBe(false);
});

test("site view payload parsing accepts API shapes and falls back to lifetime", () => {
  expect(parseSiteViewCounts({ data: { views: 1234, views_30d: 10, views_90d: 20, views_365d: 300 } })).toEqual({
    views: 1234,
    views_30d: 10,
    views_90d: 20,
    views_365d: 300,
  });
  expect(parseSiteViewCounts({ views: 7, views_30d: 3 })).toEqual({
    views: 7,
    views_30d: 3,
    views_90d: 7,
    views_365d: 7,
  });
  expect(parseSiteViewCounts({ data: { views: -1 } })).toBeNull();
  expect(parseSiteViewCounts({ data: { views: "12" } })).toBeNull();
  expect(parseSiteViewCounts(null)).toBeNull();
});

test("mergeSiteViewCounts keeps the highest value per window", () => {
  const current = { views: 4322, views_30d: 1002, views_90d: 2002, views_365d: 3002 };
  expect(mergeSiteViewCounts(current, { views: 4321, views_30d: 1003, views_90d: 2001, views_365d: 3003 })).toEqual({
    views: 4322,
    views_30d: 1003,
    views_90d: 2002,
    views_365d: 3003,
  });
  expect(mergeSiteViewCounts(null, current)).toEqual(current);
});

test("site view count formatting uses grouped numbers", () => {
  expect(formatSiteViews(4321)).toBe("4,321");
  expect(formatSiteViews(1234567)).toBe("1,234,567");
  expect(formatSiteViews(Number.NaN)).toBe("0");
});

test("countBetween counts up and down and reaches both endpoints", () => {
  expect(countBetween(1000, 2000, 0)).toBe(1000);
  expect(countBetween(1000, 2000, 1)).toBe(2000);
  expect(countBetween(1000, 2000, 0.5)).toBeGreaterThan(1000);
  expect(countBetween(1000, 2000, 0.5)).toBeLessThan(2000);
  expect(countBetween(2000, 1000, 0)).toBe(2000);
  expect(countBetween(2000, 1000, 1)).toBe(1000);
  expect(countBetween(2000, 1000, 0.5)).toBeLessThan(2000);
  expect(countBetween(2000, 1000, 0.5)).toBeGreaterThan(1000);
  expect(countBetween(1000, 2000, 2)).toBe(2000);
  expect(countBetween(1000, 2000, -1)).toBe(1000);
});
