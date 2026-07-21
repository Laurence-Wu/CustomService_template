import { contactFormSchema } from './contact-schema';

export interface ContactEmailPayload {
  name: string;
  email: string;
  phone?: string;
  currentWebsiteUrl?: string;
  message: string;
}

export interface ContactDeps {
  /** Real network call in production; a fake in tests. Never mocks `cloudflare:workers`. */
  verifyTurnstile: (token: string, remoteIp: string | undefined) => Promise<boolean>;
  /**
   * Returns false on failure — the handler must never treat that as success. Whether this
   * actually sends real email or just logs (mock mode) is decided entirely by the caller when
   * constructing this closure — see `resolveMailMode` in mailer.ts — the handler itself doesn't
   * need to know which.
   */
  sendEmail: (payload: ContactEmailPayload) => Promise<boolean>;
  /** Shown to the visitor only when a real send failure occurs (503 path). */
  businessPhone: string;
  /** The origin this deployment is actually serving from, e.g. https://example.com. */
  expectedOrigin: string;
}

export type ContactOutcome =
  { kind: 'redirect'; location: string } | { kind: 'service-unavailable'; phone: string };

const MAX_BODY_BYTES = 25_000;
export const THANK_YOU_PATH = '/contact/thank-you';
// The portfolio is a one-pager — the form lives at the #contact anchor on the homepage, not a
// separate /contact page, so a validation/verification failure redirects back there.
export const ERROR_PATH = '/?submitted=error#contact';

function isSameOrigin(request: Request, expectedOrigin: string): boolean {
  const origin = request.headers.get('origin');
  if (origin) {
    return origin === expectedOrigin;
  }
  const referer = request.headers.get('referer');
  if (referer) {
    return referer.startsWith(expectedOrigin);
  }
  // Neither header present at all — a real same-origin browser POST always sends at least one.
  return false;
}

function formDataByteSize(form: FormData): number {
  let total = 0;
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string') {
      total += key.length + value.length;
    }
  }
  return total;
}

/**
 * The whole contact-form decision tree, expressed as a pure(-ish) function over a real `Request`
 * and an injected `ContactDeps`. Every branch below is covered directly in
 * tests/contact/handler.test.ts using fake deps — no `cloudflare:workers` mocking required,
 * because the only Workers-specific code (env access, the real Turnstile/Resend fetch calls,
 * the idempotency cache) lives in the thin wrapper at src/pages/api/contact.ts, not here.
 */
export async function handleContactSubmission(
  request: Request,
  deps: ContactDeps,
): Promise<ContactOutcome> {
  if (!isSameOrigin(request, deps.expectedOrigin)) {
    return { kind: 'redirect', location: ERROR_PATH };
  }

  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return { kind: 'redirect', location: ERROR_PATH };
  }

  const form = await request.formData();

  if (formDataByteSize(form) > MAX_BODY_BYTES) {
    return { kind: 'redirect', location: ERROR_PATH };
  }

  // Honeypot: checked before Zod validation and before Turnstile/email, and deliberately
  // returns the *success* redirect — a bot that fills this field sees no signal that anything
  // was different about its submission.
  const honeypot = form.get('company');
  if (typeof honeypot === 'string' && honeypot.length > 0) {
    return { kind: 'redirect', location: THANK_YOU_PATH };
  }

  const parsed = contactFormSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { kind: 'redirect', location: ERROR_PATH };
  }

  const remoteIp = request.headers.get('cf-connecting-ip') ?? undefined;
  const turnstileOk = await deps.verifyTurnstile(parsed.data['cf-turnstile-response'], remoteIp);
  if (!turnstileOk) {
    return { kind: 'redirect', location: ERROR_PATH };
  }

  const payload: ContactEmailPayload = {
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || undefined,
    currentWebsiteUrl: parsed.data.currentWebsiteUrl || undefined,
    message: parsed.data.message,
  };

  const sent = await deps.sendEmail(payload);
  if (!sent) {
    // Never disguised as success: a real send failure is a real problem the visitor should
    // act on immediately (call instead), not a "thanks, we got it" that quietly vanishes.
    return { kind: 'service-unavailable', phone: deps.businessPhone };
  }

  return { kind: 'redirect', location: THANK_YOU_PATH };
}
