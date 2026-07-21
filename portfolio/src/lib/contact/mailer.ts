export interface ContactEmailPayload {
  name: string;
  email: string;
  phone?: string;
  currentWebsiteUrl?: string;
  message: string;
}

export type DeployEnv = 'development' | 'ci' | 'preview' | 'production';

/**
 * Hard, non-overridable gate: real email only ever goes out when DEPLOY_ENV is exactly
 * "production". Every other value — including typos, missing config, "preview", "ci", or
 * unset — resolves to the mock transport. This is what makes "preview must never send to a
 * real client inbox" true by construction rather than by convention.
 */
export function resolveMailMode(deployEnv: string | undefined): 'mock' | 'resend' {
  return deployEnv === 'production' ? 'resend' : 'mock';
}

export function renderPlainTextEmail(payload: ContactEmailPayload): string {
  const lines = [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.phone ? `Phone: ${payload.phone}` : undefined,
    payload.currentWebsiteUrl ? `Current website: ${payload.currentWebsiteUrl}` : undefined,
    '',
    payload.message,
  ].filter((line): line is string => line !== undefined);
  return lines.join('\n');
}

export interface ResendConfig {
  apiKey: string;
  toEmail: string;
  fromEmail: string;
  subjectPrefix: string;
}

/** Real network call to Resend. Returns false on any failure — callers must never treat that as success. */
export async function sendViaResend(
  config: ResendConfig,
  payload: ContactEmailPayload,
): Promise<boolean> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.fromEmail,
        to: config.toEmail,
        reply_to: payload.email,
        subject: `${config.subjectPrefix} ${payload.name}`,
        text: renderPlainTextEmail(payload),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Matches the same `(payload) => Promise<boolean>` shape as `sendViaResend` so callers can use
 * either interchangeably, but deliberately ignores `_payload` — no name, email, phone, or
 * message body, per this project's logging rule.
 */
export function sendMock(_payload: ContactEmailPayload): Promise<boolean> {
  console.log(
    '[mock mailer] contact form submission processed — DEPLOY_ENV is not "production", so no email was sent.',
  );
  return Promise.resolve(true);
}
