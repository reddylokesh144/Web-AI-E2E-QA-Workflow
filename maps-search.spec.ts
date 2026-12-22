import { test, expect } from '@playwright/test';

test.describe('Fremont map search', () => {
  test('TC-01 - Select Fremont and load its map', async ({ page }) => {
    // 1. Open a fresh logged-out Google Maps page.
    await page.goto('https://www.google.com/maps');

    // 2. Search for Fremont.
    await page.getByRole('combobox', { name: 'Search Google Maps' }).fill('Fremont');

    // 3. Select Fremont, California.
    await page.getByRole('option', { name: 'Fremont CA' }).click();

    // 4. Verify the selected Fremont place and its map route are loaded.
    await expect.poll(() => {
      const route = new URL(page.url()).pathname;
      return route.includes('/maps/place/Fremont,+CA/') &&
        route.includes('!3d37.5485396!4d-121.988583');
    }, { timeout: 10_000 }).toBe(true);
  });
});
