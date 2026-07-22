import { createHash } from 'node:crypto';

/**
 * CRLF -> LF, then strips trailing whitespace from every line. Two files that differ only in
 * line-ending style or trailing spaces are NOT real drift — this normalization is what lets the
 * SHA-256 comparison below focus on actual content differences.
 */
export function normalizeContent(text) {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n');
}

export function hashContent(text) {
  return createHash('sha256').update(normalizeContent(text), 'utf8').digest('hex');
}

/** True if two file contents are identical after normalization (real semantic equality, not byte equality). */
export function compareContents(a, b) {
  return hashContent(a) === hashContent(b);
}
