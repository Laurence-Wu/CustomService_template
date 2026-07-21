#!/usr/bin/env node
// Guards `npm run predeploy` against shipping the placeholder demo domain.
// This template has no runtime secrets (no on-demand API routes), so the only
// hard requirement is a real PUBLIC_SITE_URL.

const PLACEHOLDER_SITE_URL = 'https://example.com';
const siteUrl = process.env.PUBLIC_SITE_URL;

const problems = [];

if (!siteUrl || siteUrl === PLACEHOLDER_SITE_URL) {
  problems.push(
    `PUBLIC_SITE_URL is unset or still the development placeholder ("${PLACEHOLDER_SITE_URL}"). ` +
      'Set it to the real production domain before deploying, e.g.: ' +
      'PUBLIC_SITE_URL=https://your-client-domain.example npm run predeploy',
  );
}

if (problems.length > 0) {
  console.error('predeploy check failed:\n');
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  console.error('');
  process.exit(1);
}

console.log('predeploy check passed: PUBLIC_SITE_URL is set to a real domain.');
