import { expect, test } from '@playwright/test';
import { MOCK_URL, resetMockBackend } from './fixtures/users';
import { waitForToolHandler } from './tools/react-readiness';

async function sampleCounts(page: import('@playwright/test').Page, durationMs: number) {
  return page.evaluate((duration) => new Promise<number[]>((resolve) => {
    const values: number[] = [];
    const read = () => {
      const text = document.querySelector('[data-testid="site-views-count"]')?.textContent ?? '';
      const value = Number(text.replace(/,/g, ''));
      if (Number.isFinite(value)) values.push(value);
    };
    const start = performance.now();
    read();
    const tick = () => {
      read();
      if (performance.now() - start < duration) requestAnimationFrame(tick);
      else resolve(values);
    };
    requestAnimationFrame(tick);
  }), durationMs);
}

test('homepage hero centers a blinking site views badge and counts through 30 days, 90 days, 365 days, and lifetime', async ({ page, request }) => {
  test.setTimeout(75_000);
  await resetMockBackend(request);
  await page.goto('/');

  const badge = page.getByTestId('site-views-badge');
  const count = page.getByTestId('site-views-count');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute(
    'aria-label',
    '30 days views 1,001, 90 days views 2,001, 365 days views 3,001, Lifetime views 4,322',
    { timeout: 15000 },
  );

  const dot = badge.locator('.tb-home-site-views-dot');
  expect(await dot.evaluate((el) => getComputedStyle(el).animationName)).toBe('tb-site-views-blink');
  expect(await dot.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(34, 197, 94)');
  expect(await badge.locator('.tb-home-site-views-window').evaluate((el) => getComputedStyle(el).animationName))
    .toBe('tb-site-view-label-in');

  const centered = await badge.evaluate((el) => {
    const hero = el.closest('.tb-v2-hero');
    if (!hero) return false;
    const badgeBox = el.getBoundingClientRect();
    const heroBox = hero.getBoundingClientRect();
    return Math.abs((badgeBox.left + badgeBox.width / 2) - (heroBox.left + heroBox.width / 2)) < 2;
  });
  expect(centered).toBe(true);

  await expect(badge).toHaveAttribute('data-window', 'views_30d', { timeout: 15000 });
  await expect(count).toHaveText('1,001', { timeout: 3000 });
  await expect(badge).toHaveAttribute('data-window', 'views_90d', { timeout: 5000 });
  const upSample = await sampleCounts(page, 500);
  expect(upSample.some((value) => value > 1001 && value < 2001)).toBe(true);
  await expect(count).toHaveText('2,001', { timeout: 2000 });

  await expect(badge).toHaveAttribute('data-window', 'views_365d', { timeout: 5000 });
  await expect(count).toHaveText('3,001', { timeout: 2000 });

  await expect(badge).toHaveAttribute('data-window', 'views', { timeout: 5000 });
  await expect(count).toHaveText('4,322', { timeout: 2000 });

  await expect(badge).toHaveAttribute('data-window', 'views_30d', { timeout: 5000 });
  const downSample = await sampleCounts(page, 500);
  expect(downSample.some((value) => value < 4322 && value > 1001)).toBe(true);
  await expect(count).toHaveText('1,001', { timeout: 2000 });

  await page.goto('/tools/json-formatter');
  await expect.poll(async () => {
    const res = await request.get(`${MOCK_URL}/api/site/views`);
    return (await res.json()).data.views_30d;
  }).toBe(1002);
  await expect.poll(async () => {
    const res = await request.get(`${MOCK_URL}/api/site/views`);
    return (await res.json()).data.views;
  }).toBe(4323);

  await page.goto('/');
  await expect(badge).toHaveAttribute('aria-label', /Lifetime views 4,324/, { timeout: 15000 });
  await expect(badge).toHaveAttribute('data-window', 'views_30d', { timeout: 15000 });
  await expect(count).toHaveText('1,003', { timeout: 3000 });
});

test('mobile HTML retains the demo preview and useful homepage content', async ({ browser, baseURL, request }) => {
  const response = await request.get('/');
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toContain('Try a tool');
  expect(html).toContain('The best tool is the one that doesn');
  expect(html).toContain('href="/tools/word-counter"');
  expect(html).toContain('Browse the toolkit');
  expect(html).toContain('Tools for everyday tasks.');

  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'The dev tools you actually use every day.' })).toBeVisible();
  await expect(page.getByRole('tablist', { name: 'Try a tool' })).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Browse the toolkit' })).toHaveCount(1);
  await context.close();
});

test('below-fold home sections stay accessible and render when reached', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/');

  const toolkit = page.getByRole('heading', { name: 'Browse the toolkit' });
  await expect(toolkit).toHaveCount(1);
  const section = page.locator('main section').filter({ has: toolkit });
  await expect(section).toHaveCSS('content-visibility', 'auto');
  await expect(section.getByRole('link', { name: /word counter/i }).first()).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Every category, one click away.' })).toHaveCount(1);
  const footer = page.locator('footer.tb-v2-footer');
  await expect(footer).toHaveCSS('content-visibility', 'auto');
  await expect(footer.getByRole('link', { name: 'SaaSCity' })).toHaveCount(1);
  await toolkit.scrollIntoViewIfNeeded();
  await expect(toolkit).toBeVisible();
  await expect(section.getByRole('link', { name: /word counter/i }).first()).toBeVisible();

  const categories = page.getByRole('heading', { name: 'Every category, one click away.' });
  await expect(categories).toHaveCount(1);
  await categories.scrollIntoViewIfNeeded();
  await expect(categories).toBeVisible();
  await expect(page.getByRole('link', { name: /Browse all .* tools/i }).last()).toHaveCount(1);
  await context.close();
});

test('mobile hero tabs work as the demo approaches the viewport', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  const demo = page.locator('.tb-v2-toy');
  await demo.scrollIntoViewIfNeeded();
  const qrTab = page.getByRole('tab', { name: 'QR code' });
  // The first paint is a static preview. Its tab has no click handler until the interactive toy loads.
  await waitForToolHandler(qrTab, 'onClick');
  await qrTab.click();
  await expect(page.getByRole('tab', { name: 'QR code' })).toHaveAttribute('aria-selected', 'true');
  await expect(demo.getByLabel('Sample QR code preview')).toBeVisible();
  await expect(demo.getByRole('link', { name: 'Open QR code tool' })).toHaveAttribute('href', '/tools/qr-code-generator');
  await page.getByRole('tab', { name: 'Color' }).click();
  await expect(demo.getByRole('slider', { name: 'Hue' })).toBeVisible();
  await context.close();
});
