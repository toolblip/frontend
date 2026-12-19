import { expect, test } from "vitest";
import { formatSiteViews, parseSiteViews, shouldTrackSiteView } from "./site-views";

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

test("site view payload parsing accepts API and event shapes", () => {
  expect(parseSiteViews({ data: { views: 1234 } })).toBe(1234);
  expect(parseSiteViews({ views: 7 })).toBe(7);
  expect(parseSiteViews({ data: { views: -1 } })).toBeNull();
  expect(parseSiteViews({ data: { views: "12" } })).toBeNull();
  expect(parseSiteViews(null)).toBeNull();
});

test("site view count formatting uses grouped numbers", () => {
  expect(formatSiteViews(4321)).toBe("4,321");
  expect(formatSiteViews(1234567)).toBe("1,234,567");
  expect(formatSiteViews(Number.NaN)).toBe("0");
});
