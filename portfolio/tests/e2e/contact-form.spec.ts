import { expect, test } from '@playwright/test';

// These hit the real, built-and-served app directly at the HTTP level (not simulated through
// the Turnstile widget's UI) using Cloudflare's official always-pass test keys, configured via
// .dev.vars for local/CI runs. Cloudflare's test secret is documented to return success for any
// response token, which is exactly what makes it safe to use here without solving a real
// challenge in a headless browser.

test('valid submission redirects to the thank-you page', async ({ request, baseURL }) => {
  const response = await request.post('/api/contact', {
    headers: { Origin: baseURL! },
    form: {
      name: 'Jordan Rivera',
      email: 'jordan@example.com',
      message: 'I run a small cafe and would like a free audit of my current site.',
      'cf-turnstile-response': 'e2e-test-token',
    },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(303);
  expect(response.headers().location).toContain('/contact/thank-you');
});

test('a filled honeypot redirects to the same thank-you page but is silently dropped', async ({
  request,
  baseURL,
}) => {
  const response = await request.post('/api/contact', {
    headers: { Origin: baseURL! },
    form: {
      name: 'Bot Account',
      email: 'bot@example.com',
      message: 'This is an automated spam submission for testing purposes.',
      company: 'Filled in by a bot',
      'cf-turnstile-response': 'irrelevant',
    },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(303);
  expect(response.headers().location).toContain('/contact/thank-you');
});

test('a missing required field redirects back to the form with an error marker', async ({
  request,
  baseURL,
}) => {
  const response = await request.post('/api/contact', {
    headers: { Origin: baseURL! },
    form: {
      name: 'Jordan Rivera',
      email: 'jordan@example.com',
      'cf-turnstile-response': 'e2e-test-token',
    },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(303);
  expect(response.headers().location).toContain('submitted=error');
});

test('a missing Turnstile response redirects back with an error marker', async ({
  request,
  baseURL,
}) => {
  const response = await request.post('/api/contact', {
    headers: { Origin: baseURL! },
    form: {
      name: 'Jordan Rivera',
      email: 'jordan@example.com',
      message: 'I run a small cafe and would like a free audit of my current site.',
    },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(303);
  expect(response.headers().location).toContain('submitted=error');
});

test('unsupported HTTP methods are rejected', async ({ request }) => {
  const response = await request.get('/api/contact');
  expect(response.status()).toBe(405);
  expect(response.headers().allow).toBe('POST');
});

test('the error banner becomes visible after a redirected failure, via a real browser', async ({
  page,
  baseURL,
}) => {
  await page.goto(`${baseURL}/?submitted=error#contact`);
  await expect(page.getByRole('alert')).toBeVisible();
});
