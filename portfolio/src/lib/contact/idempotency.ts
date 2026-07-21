/**
 * Pure hashing helper used for the duplicate-submission guard. There's no database in this
 * project, so exact-once delivery isn't attempted — instead `pages/api/contact.ts` uses this
 * hash as a cache key (via the Workers Cache API, `caches.default`) to recognize the same
 * submission arriving twice within a short window (double-click, retried timeout) and avoid
 * sending the email twice. That cache-based wiring lives in the route itself, not here, because
 * `caches` is a Workers runtime global unavailable in plain Vitest — this function is the pure,
 * directly-testable part.
 */
export async function hashSubmission(
  name: string,
  email: string,
  message: string,
): Promise<string> {
  const data = new TextEncoder().encode(`${name}|${email}|${message}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}
