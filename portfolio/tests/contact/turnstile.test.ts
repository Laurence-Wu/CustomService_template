import { afterEach, describe, expect, it, vi } from 'vitest';
import { verifyTurnstileToken } from '../../src/lib/contact/turnstile';

describe('verifyTurnstileToken', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns true when Cloudflare reports success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 })),
    );
    await expect(verifyTurnstileToken('secret', 'token', '1.2.3.4')).resolves.toBe(true);
  });

  it('returns false when Cloudflare reports failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({ success: false, 'error-codes': ['invalid-input-response'] }),
            { status: 200 },
          ),
        ),
    );
    await expect(verifyTurnstileToken('secret', 'bad-token', undefined)).resolves.toBe(false);
  });

  it('returns false when the HTTP response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));
    await expect(verifyTurnstileToken('secret', 'token', undefined)).resolves.toBe(false);
  });

  it('returns false (never throws) when the network call rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    await expect(verifyTurnstileToken('secret', 'token', undefined)).resolves.toBe(false);
  });
});
