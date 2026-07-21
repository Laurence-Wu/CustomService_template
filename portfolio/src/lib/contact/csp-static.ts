/**
 * The one hand-built `Response` in this project (the 503 service-unavailable page) doesn't go
 * through Astro's page-render pipeline, so it gets its security headers set manually here
 * instead of via public/_headers.
 */
export const CONTACT_ROUTE_CSP =
  "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self'; " +
  "img-src 'self'; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; " +
  "frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; " +
  "object-src 'none'; frame-ancestors 'self'";
