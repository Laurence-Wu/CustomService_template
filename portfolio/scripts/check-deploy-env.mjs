#!/usr/bin/env node
// Guards `npm run predeploy` against shipping the placeholder domain or an unconfigured
// contact form. Unlike the two template projects, this one has real runtime secrets to check.

const PLACEHOLDER_SITE_URL = 'https://example.com';

const problems = [];

const siteUrl = process.env.PUBLIC_SITE_URL;
if (!siteUrl || siteUrl === PLACEHOLDER_SITE_URL) {
  problems.push(
    `PUBLIC_SITE_URL is unset or still the development placeholder ("${PLACEHOLDER_SITE_URL}"). ` +
      'Set it to the real production domain before deploying.',
  );
}

if (process.env.DEPLOY_ENV !== 'production') {
  problems.push(
    `DEPLOY_ENV is "${process.env.DEPLOY_ENV ?? '(unset)'}", not "production". This is a safety ` +
      'gate, not just a formality: only DEPLOY_ENV=production sends real email through Resend. ' +
      'Set DEPLOY_ENV=production for the actual deploy step (e.g. via `wrangler secret put ' +
      'DEPLOY_ENV` or the Cloudflare dashboard) once you mean it.',
  );
}

const requiredContactVars = [
  'PUBLIC_TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
  'RESEND_API_KEY',
  'CONTACT_TO_EMAIL',
  'CONTACT_FROM_EMAIL',
  'CONTACT_SUBJECT_PREFIX',
];
for (const name of requiredContactVars) {
  if (!process.env[name]) {
    problems.push(`${name} is not set — the contact form cannot work in production without it.`);
  }
}

if (problems.length > 0) {
  console.error('predeploy check failed:\n');
  for (const problem of problems) {
    console.error(`  - ${problem}`);
  }
  console.error('');
  process.exit(1);
}

console.log(
  'predeploy check passed: PUBLIC_SITE_URL, DEPLOY_ENV, and contact-form vars are all set.',
);
