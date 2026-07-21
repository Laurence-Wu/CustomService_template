import { describe, expect, it, vi } from 'vitest';
import {
  ERROR_PATH,
  THANK_YOU_PATH,
  handleContactSubmission,
  type ContactDeps,
} from '../../src/lib/contact/handler';

const EXPECTED_ORIGIN = 'https://example.com';

function makeDeps(overrides: Partial<ContactDeps> = {}): ContactDeps {
  return {
    verifyTurnstile: vi.fn().mockResolvedValue(true),
    sendEmail: vi.fn().mockResolvedValue(true),
    businessPhone: '+1 (555) 077-9142',
    expectedOrigin: EXPECTED_ORIGIN,
    ...overrides,
  };
}

function makeForm(fields: Record<string, string>): URLSearchParams {
  return new URLSearchParams(fields);
}

function makeRequest(
  fields: Record<string, string>,
  { origin = EXPECTED_ORIGIN, referer }: { origin?: string | null; referer?: string } = {},
): Request {
  const headers: Record<string, string> = { 'Content-Type': 'application/x-www-form-urlencoded' };
  if (origin) headers.Origin = origin;
  if (referer) headers.Referer = referer;
  return new Request(`${EXPECTED_ORIGIN}/api/contact`, {
    method: 'POST',
    headers,
    body: makeForm(fields).toString(),
  });
}

const validFields = {
  name: 'Jordan Rivera',
  email: 'jordan@example.com',
  message: 'I need a new website for my restaurant, please send me an audit.',
  'cf-turnstile-response': 'test-token',
};

describe('handleContactSubmission', () => {
  it('valid submission redirects to the thank-you page and sends exactly one email', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(makeRequest(validFields), deps);
    expect(outcome).toEqual({ kind: 'redirect', location: THANK_YOU_PATH });
    expect(deps.sendEmail).toHaveBeenCalledTimes(1);
  });

  it('rejects a request missing both Origin and Referer', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(makeRequest(validFields, { origin: null }), deps);
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('rejects a request with a mismatched Origin', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(
      makeRequest(validFields, { origin: 'https://evil.example' }),
      deps,
    );
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('accepts a same-origin request identified only by Referer (no Origin header)', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(
      makeRequest(validFields, { origin: null, referer: `${EXPECTED_ORIGIN}/#contact` }),
      deps,
    );
    expect(outcome).toEqual({ kind: 'redirect', location: THANK_YOU_PATH });
  });

  it('rejects an oversized body via the Content-Length guard', async () => {
    const deps = makeDeps();
    const request = makeRequest(validFields);
    request.headers.set('content-length', '999999');
    const outcome = await handleContactSubmission(request, deps);
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('honeypot filled: redirects to the SAME thank-you page as success, but never sends email', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(
      makeRequest({ ...validFields, company: 'Acme Bots Inc' }),
      deps,
    );
    expect(outcome).toEqual({ kind: 'redirect', location: THANK_YOU_PATH });
    expect(deps.sendEmail).not.toHaveBeenCalled();
    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
  });

  it('invalid email fails validation and never calls Turnstile or email', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(
      makeRequest({ ...validFields, email: 'not-an-email' }),
      deps,
    );
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('missing required message field fails validation', async () => {
    const { message: _drop, ...withoutMessage } = validFields;
    const deps = makeDeps();
    const outcome = await handleContactSubmission(makeRequest(withoutMessage), deps);
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('oversized message fails validation', async () => {
    const deps = makeDeps();
    const outcome = await handleContactSubmission(
      makeRequest({ ...validFields, message: 'x'.repeat(2001) }),
      deps,
    );
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('failed Turnstile verification redirects to error and never sends email', async () => {
    const deps = makeDeps({ verifyTurnstile: vi.fn().mockResolvedValue(false) });
    const outcome = await handleContactSubmission(makeRequest(validFields), deps);
    expect(outcome).toEqual({ kind: 'redirect', location: ERROR_PATH });
    expect(deps.sendEmail).not.toHaveBeenCalled();
  });

  it('a real send failure (Resend down) is reported as service-unavailable, never as success', async () => {
    const deps = makeDeps({ sendEmail: vi.fn().mockResolvedValue(false) });
    const outcome = await handleContactSubmission(makeRequest(validFields), deps);
    expect(outcome).toEqual({ kind: 'service-unavailable', phone: deps.businessPhone });
  });
});
