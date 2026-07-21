import { describe, expect, it } from 'vitest';
import { hashSubmission } from '../../src/lib/contact/idempotency';

describe('hashSubmission', () => {
  it('is deterministic for the same inputs', async () => {
    const a = await hashSubmission(
      'Jordan Rivera',
      'jordan@example.com',
      'Please send me an audit.',
    );
    const b = await hashSubmission(
      'Jordan Rivera',
      'jordan@example.com',
      'Please send me an audit.',
    );
    expect(a).toBe(b);
  });

  it('differs when any input differs', async () => {
    const base = await hashSubmission(
      'Jordan Rivera',
      'jordan@example.com',
      'Please send me an audit.',
    );
    const differentName = await hashSubmission(
      'Alex Rivera',
      'jordan@example.com',
      'Please send me an audit.',
    );
    const differentEmail = await hashSubmission(
      'Jordan Rivera',
      'alex@example.com',
      'Please send me an audit.',
    );
    const differentMessage = await hashSubmission(
      'Jordan Rivera',
      'jordan@example.com',
      'A different message.',
    );
    expect(base).not.toBe(differentName);
    expect(base).not.toBe(differentEmail);
    expect(base).not.toBe(differentMessage);
  });

  it('produces a hex-encoded SHA-256 digest (64 hex characters)', async () => {
    const hash = await hashSubmission('a', 'b', 'c');
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });
});
