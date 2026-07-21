import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  renderPlainTextEmail,
  resolveMailMode,
  sendMock,
  sendViaResend,
} from '../../src/lib/contact/mailer';

describe('resolveMailMode', () => {
  it('only resolves to resend when deployEnv is exactly "production"', () => {
    expect(resolveMailMode('production')).toBe('resend');
  });

  it.each(['development', 'ci', 'preview', undefined, '', 'Production', 'PRODUCTION'])(
    'resolves to mock for deployEnv=%p',
    (value) => {
      expect(resolveMailMode(value)).toBe('mock');
    },
  );
});

describe('renderPlainTextEmail', () => {
  it('includes all provided fields', () => {
    const text = renderPlainTextEmail({
      name: 'Jordan Rivera',
      email: 'jordan@example.com',
      phone: '555-0182044',
      currentWebsiteUrl: 'https://example.com',
      message: 'Please send me an audit.',
    });
    expect(text).toContain('Jordan Rivera');
    expect(text).toContain('jordan@example.com');
    expect(text).toContain('555-0182044');
    expect(text).toContain('https://example.com');
    expect(text).toContain('Please send me an audit.');
  });

  it('omits optional fields cleanly when absent', () => {
    const text = renderPlainTextEmail({
      name: 'Jordan',
      email: 'jordan@example.com',
      message: 'Hello there.',
    });
    expect(text).not.toContain('Phone:');
    expect(text).not.toContain('Current website:');
  });
});

describe('sendMock', () => {
  it('always resolves true without needing any network access', async () => {
    await expect(
      sendMock({
        name: 'Jordan',
        email: 'jordan@example.com',
        message: 'Hello there, please help.',
      }),
    ).resolves.toBe(true);
  });
});

describe('sendViaResend', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns true when Resend responds with a 2xx status', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'abc' }), { status: 200 })),
    );
    const result = await sendViaResend(
      {
        apiKey: 'key',
        toEmail: 'owner@example.com',
        fromEmail: 'noreply@example.com',
        subjectPrefix: '[Audit]',
      },
      { name: 'Jordan', email: 'jordan@example.com', message: 'Please send me an audit.' },
    );
    expect(result).toBe(true);
  });

  it('returns false when Resend responds with a non-2xx status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('error', { status: 500 })));
    const result = await sendViaResend(
      {
        apiKey: 'key',
        toEmail: 'owner@example.com',
        fromEmail: 'noreply@example.com',
        subjectPrefix: '[Audit]',
      },
      { name: 'Jordan', email: 'jordan@example.com', message: 'Please send me an audit.' },
    );
    expect(result).toBe(false);
  });

  it('returns false (never throws) when the network call rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    const result = await sendViaResend(
      {
        apiKey: 'key',
        toEmail: 'owner@example.com',
        fromEmail: 'noreply@example.com',
        subjectPrefix: '[Audit]',
      },
      { name: 'Jordan', email: 'jordan@example.com', message: 'Please send me an audit.' },
    );
    expect(result).toBe(false);
  });
});
