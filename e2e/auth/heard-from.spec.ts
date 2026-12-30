import { test, expect } from '@playwright/test';

const user = { id: 901, name: 'New User', email: 'new@example.test', username: 'new-user', ask_heard_from: true };

test.describe('How did you hear about us', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/auth/me', (route) => route.fulfill({ json: { user, token: 't' } }));
  });

  for (const [button, choice] of [['AI assistant', 'ai'], ['Skip this question', 'skipped']]) {
    test(`"${button}" sends ${choice} once and closes the question`, async ({ page }) => {
      const sent: unknown[] = [];
      await page.route('**/api/auth/heard-from', (route) => {
        sent.push(route.request().postDataJSON());
        return route.fulfill({ json: { recorded: true } });
      });
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto('/pricing');

      const card = page.getByRole('region', { name: 'How did you hear about us?' });
      await expect(card).toBeInViewport({ ratio: 1 });
      await card.getByRole('button', { name: button }).click();

      await expect(card).toHaveCount(0);
      expect(sent).toEqual([{ choice }]);
    });
  }
});
