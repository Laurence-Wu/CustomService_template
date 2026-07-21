import { expect, test } from '@playwright/test';

test('homepage loads with expected title and primary nav', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Fieldstone Web Studio/);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
});

test('both demo cards are present with configured links', async ({ page }) => {
  await page.goto('/');
  const restaurantLink = page.getByRole('link', { name: /View demo/ }).first();
  await expect(restaurantLink).toBeVisible();
  const links = await page.getByRole('link', { name: /View demo/ }).all();
  expect(links.length).toBe(2);
});

test('pricing section renders configured packages', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Essentials Sprint' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Full Sprint' })).toBeVisible();
});

test('unknown routes render the custom 404 page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
