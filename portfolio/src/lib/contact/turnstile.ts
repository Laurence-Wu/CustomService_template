/**
 * Real network call to Cloudflare's Turnstile verification endpoint. Kept as a thin, isolated
 * function so `handler.ts` never has to know how verification actually happens — tests inject
 * a fake `verifyTurnstile` instead of mocking this module or `cloudflare:workers`.
 */
export async function verifyTurnstileToken(
  secret: string,
  token: string,
  remoteIp: string | undefined,
): Promise<boolean> {
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) {
      body.set('remoteip', remoteIp);
    }
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!response.ok) {
      return false;
    }
    const data = (await response.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    // Network failure, timeout, malformed response, etc. — treat as a failed verification,
    // never as a bypass.
    return false;
  }
}
