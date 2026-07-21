// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';

// PUBLIC_SITE_URL is a plain build-time env var (set by the shell, CI, or Cloudflare
// Workers Builds' own build-time environment variables) — separate from the Workers
// *runtime* secrets that live in .dev.vars / `wrangler secret put`. It defaults to
// https://example.com for local development; `npm run predeploy` refuses to deploy
// while it's still that placeholder.
const siteUrl = process.env.PUBLIC_SITE_URL ?? 'https://example.com';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  // No astro:assets Image/Picture usage in this project — all photos are pre-sized,
  // locally stored files referenced by plain URL path. `imageService: 'passthrough'` also
  // stops the adapter from provisioning an unused Cloudflare Images binding. The one
  // on-demand route (src/pages/api/contact.ts) returns raw Response objects, not
  // Astro-rendered pages, so it's unaffected by this and by `output: 'static'`.
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [sitemap()],
  build: {
    // Always emit CSS as external stylesheet links, never inlined <style> tags, so the
    // site's Content-Security-Policy (set via public/_headers) never needs 'unsafe-inline'
    // or per-build style hashes.
    inlineStylesheets: 'never',
  },
});
