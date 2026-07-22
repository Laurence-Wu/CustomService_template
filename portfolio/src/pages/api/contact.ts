export const prerender = false;

import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import {
  handleContactSubmission,
  THANK_YOU_PATH,
  type ContactDeps,
} from '../../lib/contact/handler';
import { verifyTurnstileToken } from '../../lib/contact/turnstile';
import { sendViaResend, sendMock, resolveMailMode } from '../../lib/contact/mailer';
import { hashSubmission } from '../../lib/contact/idempotency';
import { applyContactRouteSecurityHeaders } from '../../lib/contact/csp-static';
import { siteConfig } from '../../config/site.config';

// A synthetic same-origin-looking URL used only as a Cache API key namespace — never fetched.
const IDEMPOTENCY_CACHE_ORIGIN = 'https://contact-idempotency.internal.invalid';
const MAX_BODY_BYTES = 25_000;

/**
 * `caches.default` is a real Workers runtime global (the Cache API's special default cache,
 * available with no binding configuration), but TypeScript resolves the ambient `caches` global
 * against lib.dom.d.ts's standard `CacheStorage` interface (which has no `.default`) merged with
 * the Workers runtime one — in practice the merge doesn't surface `.default` here, so this local
 * cast documents the actual runtime shape instead of fighting the ambient type merge.
 */
interface WorkersDefaultCache {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
}
const workersCache = (caches as unknown as { default: WorkersDefaultCache }).default;

/** Astro calls ALL only for methods without a dedicated export — i.e. everything but POST. */
export const ALL: APIRoute = () => {
  const headers = new Headers({ Allow: 'POST' });
  applyContactRouteSecurityHeaders(headers);
  return new Response('Method not allowed', { status: 405, headers });
};

export const POST: APIRoute = async ({ request }) => {
  const expectedOrigin = new URL(request.url).origin;
  const mailMode = resolveMailMode(env.DEPLOY_ENV);

  const deps: ContactDeps = {
    verifyTurnstile: (token, remoteIp) =>
      verifyTurnstileToken(env.TURNSTILE_SECRET_KEY, token, remoteIp),
    sendEmail: (payload) => {
      if (mailMode === 'mock') {
        return sendMock(payload);
      }
      // RESEND_API_KEY is only in `secrets.required` for the production environment (see
      // wrangler.jsonc) — preview structurally may not have it set, hence the optional type.
      // This branch should be unreachable in practice (mailMode only resolves to 'resend' when
      // DEPLOY_ENV=production, and Wrangler refuses to deploy production without this secret),
      // but if it ever is, fail safely into the existing 503 path rather than crash.
      if (!env.RESEND_API_KEY) {
        return Promise.resolve(false);
      }
      return sendViaResend(
        {
          apiKey: env.RESEND_API_KEY,
          toEmail: env.CONTACT_TO_EMAIL,
          fromEmail: env.CONTACT_FROM_EMAIL,
          subjectPrefix: env.CONTACT_SUBJECT_PREFIX,
        },
        payload,
      );
    },
    businessPhone: siteConfig.publicPhone,
    expectedOrigin,
  };

  // Best-effort duplicate-submission guard (no database in this project). A rapid resubmission
  // of the same name/email/message within ~60s is recognized via the Workers Cache API and
  // skips a second Turnstile check and email send. This is an optimization, not a correctness
  // guarantee (the cache is per-colo and eventually consistent) — any failure here just falls
  // through to the normal path rather than blocking a real submission.
  const idempotencyKey = await buildIdempotencyKey(request);
  if (idempotencyKey) {
    const cached = await workersCache.match(idempotencyKey);
    if (cached) {
      return redirectResponse(request, THANK_YOU_PATH);
    }
  }

  const outcome = await handleContactSubmission(request, deps);

  if (outcome.kind === 'redirect') {
    if (idempotencyKey && outcome.location === THANK_YOU_PATH) {
      await workersCache.put(
        idempotencyKey,
        new Response('1', { headers: { 'Cache-Control': 'max-age=60' } }),
      );
    }
    return redirectResponse(request, outcome.location);
  }

  const serviceUnavailableHeaders = new Headers({ 'Content-Type': 'text/html; charset=utf-8' });
  applyContactRouteSecurityHeaders(serviceUnavailableHeaders);
  return new Response(renderServiceUnavailablePage(outcome.phone), {
    status: 503,
    headers: serviceUnavailableHeaders,
  });
};

async function buildIdempotencyKey(request: Request): Promise<Request | undefined> {
  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return undefined;
  }
  try {
    const form = await request.clone().formData();
    const name = form.get('name');
    const email = form.get('email');
    const message = form.get('message');
    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      return undefined;
    }
    const hash = await hashSubmission(name, email, message);
    return new Request(`${IDEMPOTENCY_CACHE_ORIGIN}/${hash}`);
  } catch {
    return undefined;
  }
}

function redirectResponse(request: Request, location: string): Response {
  const url = new URL(location, request.url);
  const headers = new Headers({ Location: url.toString() });
  applyContactRouteSecurityHeaders(headers);
  return new Response(null, { status: 303, headers });
}

function renderServiceUnavailablePage(phone: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>We couldn't send your message</title>
</head>
<body>
<h1>We couldn't send your message</h1>
<p>Something went wrong on our end while delivering your message. Please call us directly instead:</p>
<p><a href="tel:${phone.replace(/[^\d+]/g, '')}">${phone}</a></p>
<p><a href="/#contact">Back to the contact form</a></p>
</body>
</html>`;
}
