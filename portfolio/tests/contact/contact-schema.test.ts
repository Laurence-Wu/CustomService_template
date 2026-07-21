import { describe, expect, it } from 'vitest';
import { contactFormSchema } from '../../src/lib/contact/contact-schema';

const validInput = {
  name: 'Jordan Rivera',
  email: 'jordan@example.com',
  phone: '555-018-2044',
  currentWebsiteUrl: 'https://example.com',
  message: 'I need a new website for my restaurant, please send me an audit.',
  'cf-turnstile-response': 'test-token',
};

describe('contactFormSchema', () => {
  it('accepts a fully valid submission', () => {
    expect(contactFormSchema.safeParse(validInput).success).toBe(true);
  });

  it('accepts a submission with optional fields omitted', () => {
    const { phone: _phone, currentWebsiteUrl: _url, ...minimal } = validInput;
    expect(contactFormSchema.safeParse(minimal).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = contactFormSchema.safeParse({ ...validInput, email: 'not-an-email' });
    expect(result.success).toBe(false);
  });

  it('rejects a message under 10 characters', () => {
    const result = contactFormSchema.safeParse({ ...validInput, message: 'too short' });
    expect(result.success).toBe(false);
  });

  it('rejects an oversized message', () => {
    const result = contactFormSchema.safeParse({ ...validInput, message: 'x'.repeat(2001) });
    expect(result.success).toBe(false);
  });

  it('rejects a missing name', () => {
    const { name: _drop, ...withoutName } = validInput;
    const result = contactFormSchema.safeParse(withoutName);
    expect(result.success).toBe(false);
  });

  it('rejects a missing Turnstile response', () => {
    const { 'cf-turnstile-response': _drop, ...withoutToken } = validInput;
    const result = contactFormSchema.safeParse(withoutToken);
    expect(result.success).toBe(false);
  });
});
