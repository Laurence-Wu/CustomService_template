import { expect, test } from '@playwright/test';

test('homepage loads with expected title and primary nav', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Steady Hands Barbershop/);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
});

test('primary call-to-action points at the configured booking URL', async ({ page }) => {
  await page.goto('/');
  const cta = page.getByRole('link', { name: 'Book an appointment' });
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute('href', 'https://booking.example.com/steady-hands');
});

test('services page renders services from data', async ({ page }) => {
  await page.goto('/services');
  await expect(page.getByRole('heading', { name: 'Classic Haircut' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hot Towel Straight-Razor Shave' })).toBeVisible();
});

test('unknown routes render the custom 404 page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
