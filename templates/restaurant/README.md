# Restaurant / food-cart template — "Rolling Skillet" (fictional concept demo)

This is a fictional concept demo, not a real business. It exists to show what this starter
kit produces for a restaurant or food-cart client — a fully static Astro site with a typed,
validated configuration file as its main customization surface.

## What's here

- A mobile food-cart business (`locationMode: 'weekly-schedule'`) with a menu, gallery, hours,
  weekly location schedule, FAQ, and static contact info.
- **No contact form / backend in this milestone.** Only `portfolio` has the one working
  contact endpoint in this repository right now — see the root README for why. This
  template's "Contact" section is static phone/email/social links.
- Photos are real, properly licensed photos downloaded once from Wikimedia Commons and
  stored locally under `public/images/` — see `public/images/PROVENANCE.md` and the
  `/photo-credits` page for full attribution.

## Customizing this for a real client

Almost everything client-specific lives in two files:

- `src/config/site.config.ts` — business name, contact info, hours, theme colors, SEO fields.
  Validated by `src/config/site.schema.ts` (which extends the shared primitives in
  `src/config/common.schema.ts`) — an invalid value fails `npm run build` immediately with a
  message naming the exact field.
- `src/data/menu.data.ts` — the menu itself.

To re-skin the color palette, also update `src/styles/tokens.css` — see the comment at the
top of that file for why colors aren't injected automatically from the config object.

## Local setup

Use `npm ci` for normal setup (installs exactly what's in `package-lock.json`, deterministic).
Reach for plain `npm install` only when you're intentionally adding or updating a dependency.

```
npm ci
npm run dev
```

## Validation

```
npm run validate:fast   # format check, lint, typecheck, unit tests
npm run validate:full   # validate:fast + production build + Playwright smoke tests
```

## Deploying

```
npm run predeploy   # fails if PUBLIC_SITE_URL is still the https://example.com placeholder
npm run deploy       # predeploy, then `wrangler deploy`
```

This project has no runtime secrets (no on-demand API routes), so there's nothing to put in
`.dev.vars` — see `.dev.vars.example` for details. `PUBLIC_SITE_URL` is a plain build-time
environment variable (not a Workers binding); set it in your shell, CI, or in Cloudflare
Workers Builds' build-time environment variables.

### Cloudflare Workers Builds (dashboard)

Create a Worker service pointed at this repository with **root directory** set to
`templates/restaurant` (if connecting the monorepo directly rather than a copy of just this
folder), build command `npm run build`, and deploy commands `npx wrangler deploy` (production,
branch `main`) / `npx wrangler versions upload` (preview, other branches).
