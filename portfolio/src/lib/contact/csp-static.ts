/**
 * Every hand-built `Response` this route returns (405 method-not-allowed, the 303 redirect, and
 * the 503 service-unavailable page) bypasses Astro's page-render pipeline entirely, so none of
 * them pick up `public/_headers` automatically — that file only applies to Cloudflare's static
 * asset responses. These headers are applied manually in src/pages/api/contact.ts instead, and
 * intentionally match the same header names/values used there for every other page.
 */
export const CONTACT_ROUTE_CSP =
  "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self'; " +
  "img-src 'self'; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; " +
  "frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; " +
  "object-src 'none'; frame-ancestors 'self'";

export const CONTACT_ROUTE_SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), camera=(), microphone=(), payment=()',
  'Content-Security-Policy': CONTACT_ROUTE_CSP,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
};

/** Applies CONTACT_ROUTE_SECURITY_HEADERS onto an existing Headers instance, in place. */
export function applyContactRouteSecurityHeaders(headers: Headers): void {
  for (const [name, value] of Object.entries(CONTACT_ROUTE_SECURITY_HEADERS)) {
    headers.set(name, value);
  }
}
