import { expect, test } from '@playwright/test';

test('homepage loads with expected title and primary nav', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Rolling Skillet/);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
});

test('primary call-to-action points at the configured ordering URL', async ({ page }) => {
  await page.goto('/');
  const cta = page.getByRole('link', { name: 'Order Ahead' });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute('href', 'https://order.example.com/rolling-skillet');
});

test('menu page renders items grouped by category', async ({ page }) => {
  await page.goto('/menu');
  await expect(page.getByRole('heading', { name: 'Sandwiches' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Smoked Cheddar Melt' })).toBeVisible();
});

test('unknown routes render the custom 404 page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
