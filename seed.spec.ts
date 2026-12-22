import { test, expect } from '@playwright/test';

// Seed: opens the public Google Maps application for planner/generator discovery.
test.describe('Seed', () => {
  test('seed', async ({ page }) => {
    await page.goto('https://www.google.com/maps');
  });
});
