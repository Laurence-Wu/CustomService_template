/**
 * These are checked by NAME only, not by full-file comparison — the three projects'
 * `public/_headers` intentionally carry different Content-Security-Policy values (only the
 * portfolio needs the Turnstile script-src/connect-src/frame-src allowances), so diffing the
 * files against each other would be a false-positive machine, not a real safety check.
 */
export const REQUIRED_HEADER_NAMES = [
  'X-Frame-Options',
  'X-Content-Type-Options',
  'Referrer-Policy',
  'Permissions-Policy',
  'Strict-Transport-Security',
  'Content-Security-Policy',
];

/** Returns the subset of REQUIRED_HEADER_NAMES not found as a header line in the given _headers file content. */
export function findMissingHeaders(headersFileContent) {
  return REQUIRED_HEADER_NAMES.filter((name) => {
    const pattern = new RegExp(`^\\s*${name}:`, 'im');
    return !pattern.test(headersFileContent);
  });
}
