import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeContent, hashContent, compareContents } from './lib/duplicate-check.mjs';
import { findMissingHeaders, REQUIRED_HEADER_NAMES } from './lib/headers-check.mjs';

test('normalizeContent converts CRLF to LF and strips trailing whitespace', () => {
  const input = 'line one  \r\nline two\t\r\nline three\n';
  assert.equal(normalizeContent(input), 'line one\nline two\nline three\n');
});

test('compareContents treats CRLF vs LF as identical (not drift)', () => {
  const lf = 'export const x = 1;\nexport const y = 2;\n';
  const crlf = 'export const x = 1;\r\nexport const y = 2;\r\n';
  assert.equal(compareContents(lf, crlf), true);
});

test('compareContents treats trailing-whitespace-only differences as identical (not drift)', () => {
  const a = 'export const x = 1;   \n';
  const b = 'export const x = 1;\n';
  assert.equal(compareContents(a, b), true);
});

// The negative test: proves the checker actually detects a real, semantic change — not just that
// it returns `true` for everything.
test('compareContents detects real semantic drift between two function bodies', () => {
  const original = 'export function formatPrice(n) {\n  return `$${n.toFixed(2)}`;\n}\n';
  const drifted = 'export function formatPrice(n) {\n  return `USD ${n.toFixed(2)}`;\n}\n';
  assert.equal(compareContents(original, drifted), false);
});

test('hashContent produces different hashes for different normalized content', () => {
  assert.notEqual(hashContent('a'), hashContent('b'));
});

test('hashContent produces a stable 64-char hex SHA-256 digest', () => {
  const hash = hashContent('export const x = 1;\n');
  assert.match(hash, /^[0-9a-f]{64}$/);
});

test('findMissingHeaders reports every required header absent from an empty file', () => {
  const missing = findMissingHeaders('');
  assert.deepEqual(missing.sort(), [...REQUIRED_HEADER_NAMES].sort());
});

test('findMissingHeaders reports nothing when all required headers are present', () => {
  const content = [
    '/*',
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: geolocation=()',
    '  Strict-Transport-Security: max-age=63072000',
    "  Content-Security-Policy: default-src 'self'",
  ].join('\n');
  assert.deepEqual(findMissingHeaders(content), []);
});

test('findMissingHeaders reports only the specific header that is absent', () => {
  const content = [
    '/*',
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: geolocation=()',
    "  Content-Security-Policy: default-src 'self'",
  ].join('\n');
  assert.deepEqual(findMissingHeaders(content), ['Strict-Transport-Security']);
});
