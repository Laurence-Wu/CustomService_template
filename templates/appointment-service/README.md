# Appointment-service template — "Steady Hands Barbershop" (fictional concept demo)

This is a fictional concept demo, not a real business. It exists to show what this starter
kit produces for an appointment-based local service client — a fully static Astro site with
a typed, validated configuration file as its main customization surface.

## What's here

- A fixed-location barbershop with services (with optional prices/durations), a process
  section, a shop/team introduction, a gallery, and a reviews section that's honestly empty
  (see `src/data/reviews.data.ts` for why — no fabricated reviews) until a real client supplies
  real ones.
- **No contact form / backend in this milestone.** Only `portfolio` has the one working
  contact endpoint in this repository right now — see the root README for why. This
  template's "Contact" section is static phone/email/location info.
- Booking is an external URL (`bookingUrl` / `primaryCallToAction`) — there's no custom booking
  calendar here.
- Photos are real, properly licensed photos downloaded once from Wikimedia Commons and stored
  locally under `public/images/` — see `public/images/PROVENANCE.md` and the `/photo-credits`
  page for full attribution.

## Customizing this for a real client

- `src/config/site.config.ts` — business name, contact info, hours, theme colors, SEO fields,
  process steps, service-area note. Validated by `src/config/site.schema.ts` (which extends the
  shared primitives in `src/config/common.schema.ts`) — an invalid value fails `npm run build`
  immediately with a message naming the exact field.
- `src/data/services.data.ts` — the service list.
- `src/data/reviews.data.ts` — leave empty, or fill in with the client's real reviews.

To re-skin the color palette, also update `src/styles/tokens.css` — see the comment at the top
of that file for why colors aren't injected automatically from the config object.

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
`templates/appointment-service` (if connecting the monorepo directly rather than a copy of
just this folder), build command `npm run build`, and deploy commands `npx wrangler deploy`
(production, branch `main`) / `npx wrangler versions upload` (preview, other branches).
