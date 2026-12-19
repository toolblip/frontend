import { expect, test } from 'vitest';
import { TOOL_VIEW_WINDOWS, formatViewCount, viewWindowCount } from './tool-view-windows';

test('view badge windows run from 365 days down to 30 days', () => {
  expect(TOOL_VIEW_WINDOWS.map((window) => window.days)).toEqual([365, 180, 90, 30]);
  expect(TOOL_VIEW_WINDOWS.map((window) => window.key)).toEqual([
    'views_365d',
    'views_180d',
    'views_90d',
    'views_30d',
  ]);
});

test('viewWindowCount prefers each window count and falls back to lifetime views', () => {
  const stats = { views: 99, views_365d: 40, views_180d: 30, views_90d: 20, views_30d: 10 };
  for (const window of TOOL_VIEW_WINDOWS) {
    expect(viewWindowCount(stats, window.key)).toBe(stats[window.key]);
  }
  expect(viewWindowCount({ views: 12 }, 'views_365d')).toBe(12);
  expect(viewWindowCount({ views: 12, views_30d: 0 }, 'views_30d')).toBe(0);
  expect(viewWindowCount({}, 'views_90d')).toBe(0);
  expect(viewWindowCount({ views: -4 }, 'views_365d')).toBe(0);
  expect(viewWindowCount({ views: 5, views_90d: Number.NaN }, 'views_90d')).toBe(5);
});

test('formatViewCount matches the existing engagement counter formatting', () => {
  expect(formatViewCount(0)).toBe('0');
  expect(formatViewCount(9999)).toBe('9,999');
  expect(formatViewCount(10000)).toBe('10K');
  expect(formatViewCount(123456)).toBe('123K');
  expect(formatViewCount(Number.NaN)).toBe('0');
});
