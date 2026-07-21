import { z } from 'zod';

/**
 * The audit-request form's fields. The honeypot field ("company") is deliberately NOT part of
 * this schema — it's checked directly against the raw FormData before this schema ever runs,
 * so a filled honeypot short-circuits to the same outcome as success without ever touching
 * validation, Turnstile, or email (see handler.ts).
 */
export const contactFormSchema = z.object({
  name: z.string().min(2, { error: 'Please enter your name' }).max(100),
  email: z.email({ error: 'Please enter a valid email address' }),
  phone: z.string().max(20).optional(),
  currentWebsiteUrl: z.string().max(200).optional(),
  message: z.string().min(10, { error: 'Message must be at least 10 characters' }).max(2000),
  'cf-turnstile-response': z.string().min(1, { error: 'Verification challenge missing' }),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
