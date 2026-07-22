#!/usr/bin/env node
// Guards `npm run predeploy`. This script runs at BUILD time (e.g. inside Cloudflare Workers
// Builds' build step), where only PUBLIC_* build-time variables are guaranteed to be exposed as
// process.env — Workers runtime secrets (TURNSTILE_SECRET_KEY, RESEND_API_KEY, CONTACT_TO_EMAIL,
// CONTACT_FROM_EMAIL, CONTACT_SUBJECT_PREFIX) are NOT available here and this script must not
// assume otherwise. Their presence is instead enforced at deploy time by Wrangler's own
// `secrets.required` declaration in wrangler.jsonc (per environment) — `wrangler deploy` /
// `wrangler versions upload` refuse to proceed if a required secret isn't configured on the
// target Worker. DEPLOY_ENV is likewise no longer checked here: it's a plain, non-secret `vars`
// value committed per environment in wrangler.jsonc, not something predeploy can meaningfully
// validate at build time.

const PLACEHOLDER_SITE_URL = 'https://example.com';

const problems = [];

const siteUrl = process.env.PUBLIC_SITE_URL;
if (!siteUrl || siteUrl === PLACEHOLDER_SITE_URL) {
  problems.push(
    `PUBLIC_SITE_URL is unset or still the development placeholder ("${PLACEHOLDER_SITE_URL}"). ` +
      'Set it to the real production domain before deploying.',
  );
}

if (!process.env.PUBLIC_TURNSTILE_SITE_KEY) {
  problems.push(
    'PUBLIC_TURNSTILE_SITE_KEY is not set. This is a build-time value baked into the static ' +
      "HTML — the contact form's Turnstile widget will not render without it.",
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

console.log(
  'predeploy check passed: build-time values (PUBLIC_SITE_URL, PUBLIC_TURNSTILE_SITE_KEY) look real, not placeholders.',
);
console.log(
  'Runtime secrets (TURNSTILE_SECRET_KEY, RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, ' +
    "CONTACT_SUBJECT_PREFIX) aren't checked here — they're validated separately by Wrangler's " +
    'secrets.required gate when `wrangler deploy` / `wrangler versions upload` actually runs.',
);
