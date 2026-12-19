import { expect, test } from '@playwright/test';
import { MOCK_URL, resetMockBackend, VALID_USER } from '../fixtures/users';

// Passkey sign in needs a WebAuthn assertion. Stub only the browser call; the mock backend checks the credential id.
const STUB_PASSKEY_ASSERTION = () => {
  const buffer = () => new Uint8Array([1]).buffer;
  (navigator.credentials as CredentialsContainer).get = async () => ({
    id: 'mock-cred',
    rawId: buffer(),
    type: 'public-key',
    authenticatorAttachment: 'platform',
    response: { authenticatorData: buffer(), clientDataJSON: buffer(), signature: buffer(), userHandle: null },
    getClientExtensionResults: () => ({}),
  }) as unknown as Credential;
};

async function signInFromFavoriteDialog(page: import('@playwright/test').Page, request: import('@playwright/test').APIRequestContext) {
  await request.post(`${MOCK_URL}/__seed-passkey`, { data: { email: VALID_USER.email, credential_id: 'mock-cred' } });
  await page.addInitScript(STUB_PASSKEY_ASSERTION);
}

// Exercise both response orders without sleeps or backend response fabrication.
for (const refreshOrder of ['before', 'after'] as const) {
  test(`inline login keeps the saved favorite when the session refresh arrives ${refreshOrder} the save`, async ({ page, request }) => {
    await resetMockBackend(request);
    await signInFromFavoriteDialog(page, request);
    await page.goto('/tools/json-formatter');
    const favorite = page.getByTestId('tool-favorite-button');
    await expect(favorite).toBeEnabled();
    await expect(page.getByTestId('tool-view-count')).toContainText('1');

    let snapshotReady!: () => void;
    const snapshotCaptured = new Promise<void>(resolve => { snapshotReady = resolve; });
    let releaseRefresh!: () => void;
    const refreshReleased = new Promise<void>(resolve => { releaseRefresh = resolve; });
    let refreshDelivered!: () => void;
    const refreshFinished = new Promise<void>(resolve => { refreshDelivered = resolve; });

    // These routes are installed after guest startup, so this GET is the
    // user.id-triggered refresh. Capture a real pre-save backend snapshot.
    await page.route('**/api/tools/json-formatter/engagement', async route => {
      const response = await route.fetch();
      snapshotReady();
      if (refreshOrder === 'after') await refreshReleased;
      await route.fulfill({ response });
      refreshDelivered();
    });
    await page.route('**/api/tools/json-formatter/favorite', async route => {
      await snapshotCaptured;
      if (refreshOrder === 'before') await refreshFinished;
      await route.continue();
    });

    await favorite.click();
    const dialog = page.getByRole('dialog', { name: /Sign in to favorite JSON Formatter/i });
    await dialog.getByRole('button', { name: 'Sign in with passkey' }).click();
    await expect(dialog).toBeHidden();
    await expect(favorite).toHaveText('Favorited');
    await expect(favorite).toBeEnabled();

    if (refreshOrder === 'after') {
      const staleResponse = page.waitForResponse('**/api/tools/json-formatter/engagement');
      releaseRefresh();
      await (await staleResponse).finished();
      // Allow the delivered fetch response and React's next paint to settle
      // before checking that the older snapshot did not undo the saved state.
      await page.evaluate(() => new Promise<void>(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }));
    }

    await expect(favorite).toHaveText('Favorited');
    await expect(favorite).toHaveClass(/bg-red-600/);
    await expect(page.getByTestId('tool-favorite-count')).toHaveText('1');
    await page.unrouteAll({ behavior: 'wait' });
    await page.reload();
    await expect(favorite).toHaveText('Favorited');
    await expect(page.getByTestId('tool-favorite-count')).toHaveText('1');
    await page.goto('/dashboard');
    await expect(page.locator('#favorite-tools').getByRole('link', { name: /JSON Formatter/i })).toBeVisible();
  });
}

// A view or share request that started while signed out can return after the
// favorite save. Its payload has viewer_favorited false and must not replace it.
for (const lateWrite of ['view', 'share'] as const) {
  test(`a late ${lateWrite} response does not clear a favorite saved after login`, async ({ page, request, context }) => {
    await resetMockBackend(request);
    await signInFromFavoriteDialog(page, request);
    let releaseLateWrite!: () => void;
    const lateWriteReleased = new Promise<void>(resolve => { releaseLateWrite = resolve; });
    let lateWriteSeen!: () => void;
    const lateWriteCaptured = new Promise<void>(resolve => { lateWriteSeen = resolve; });

    await page.route(`**/api/tools/json-formatter/${lateWrite}`, async route => {
      if (route.request().method() !== 'POST') {
        await route.continue();
        return;
      }
      const response = await route.fetch();
      lateWriteSeen();
      await lateWriteReleased;
      await route.fulfill({ response });
    });

    await page.goto('/tools/json-formatter', { waitUntil: 'domcontentloaded' });
    const favorite = page.getByTestId('tool-favorite-button');
    await expect(favorite).toBeEnabled();

    if (lateWrite === 'share') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.getByTestId('tool-share-count').click();
      await page.getByRole('button', { name: /Copy link/i }).click();
    }
    await lateWriteCaptured;

    await favorite.click();
    const dialog = page.getByRole('dialog', { name: /Sign in to favorite JSON Formatter/i });
    await dialog.getByRole('button', { name: 'Sign in with passkey' }).click();
    await expect(dialog).toBeHidden();
    await expect(favorite).toHaveText('Favorited');

    const lateResponse = page.waitForResponse(response => response.url().includes(`/api/tools/json-formatter/${lateWrite}`) && response.request().method() === 'POST');
    releaseLateWrite();
    await (await lateResponse).finished();
    await page.evaluate(() => new Promise<void>(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    }));

    await expect(favorite).toHaveText('Favorited');
    await expect(favorite).toHaveClass(/bg-red-600/);
    await expect(page.getByTestId('tool-favorite-count')).toHaveText('1');
  });
}
