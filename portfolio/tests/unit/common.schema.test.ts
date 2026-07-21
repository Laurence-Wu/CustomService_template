import { describe, expect, it } from 'vitest';
import {
  addressSchema,
  businessSchemaBase,
  checkUniqueIds,
  hexColorSchema,
  idSchema,
  localImagePathSchema,
  openingHoursDaySchema,
  phoneDisplaySchema,
  timeHHMMSchema,
} from '../../src/config/common.schema';
import { z } from 'zod';

const validBusiness = {
  businessName: 'Test Cafe',
  shortDescription: 'A short description of the business for testing purposes.',
  fullDescription: 'A much longer description of the business, well over thirty characters long.',
  businessType: 'Cafe',
  publicPhone: '+1 (555) 123-4567',
  publicEmail: 'hello@example.com',
  websiteUrl: 'https://example.com',
  primaryCallToAction: { label: 'Order Now', href: 'https://order.example.com' },
  timezone: 'America/Denver',
  openingHours: [
    { day: 'mon', closed: false, open: '09:00', close: '17:00' },
    { day: 'tue', closed: false, open: '09:00', close: '17:00' },
    { day: 'wed', closed: false, open: '09:00', close: '17:00' },
    { day: 'thu', closed: false, open: '09:00', close: '17:00' },
    { day: 'fri', closed: false, open: '09:00', close: '17:00' },
    { day: 'sat', closed: true },
    { day: 'sun', closed: true },
  ],
  socialLinks: [],
  logo: '/images/logo.svg',
  socialPreviewImage: '/images/social-preview.jpg',
  theme: {
    colorPrimary: '#123456',
    colorSecondary: '#654321',
    colorAccent: '#abcdef',
    colorBackground: '#ffffff',
    colorForeground: '#000000',
  },
  seo: {
    title: 'Test Cafe | A Great Place to Eat',
    description: 'Test Cafe is a wonderful place to eat lunch and dinner in the test district.',
    canonicalUrl: 'https://example.com',
  },
};

describe('businessSchemaBase', () => {
  it('accepts a fully valid business config', () => {
    expect(() => businessSchemaBase.parse(validBusiness)).not.toThrow();
  });

  it('rejects a missing required field', () => {
    const { businessName: _drop, ...withoutName } = validBusiness;
    const result = businessSchemaBase.safeParse(withoutName);
    expect(result.success).toBe(false);
  });

  it('rejects an invalid email', () => {
    const result = businessSchemaBase.safeParse({ ...validBusiness, publicEmail: 'not-an-email' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid websiteUrl', () => {
    const result = businessSchemaBase.safeParse({ ...validBusiness, websiteUrl: 'not a url' });
    expect(result.success).toBe(false);
  });

  it('requires exactly 7 openingHours entries', () => {
    const result = businessSchemaBase.safeParse({
      ...validBusiness,
      openingHours: validBusiness.openingHours.slice(0, 6),
    });
    expect(result.success).toBe(false);
  });
});

describe('idSchema', () => {
  it('accepts kebab-case ids', () => {
    expect(idSchema.safeParse('grilled-cheese').success).toBe(true);
  });
  it('rejects uppercase or underscore ids', () => {
    expect(idSchema.safeParse('Grilled_Cheese').success).toBe(false);
  });
});

describe('phoneDisplaySchema', () => {
  it('accepts a formatted phone number', () => {
    expect(phoneDisplaySchema.safeParse('+1 (555) 018-2044').success).toBe(true);
  });
  it('rejects letters', () => {
    expect(phoneDisplaySchema.safeParse('call-me-maybe').success).toBe(false);
  });
});

describe('localImagePathSchema', () => {
  it('accepts a local /images/ path', () => {
    expect(localImagePathSchema.safeParse('/images/logo.svg').success).toBe(true);
  });
  it('rejects a remote URL', () => {
    expect(localImagePathSchema.safeParse('https://cdn.example.com/logo.svg').success).toBe(false);
  });
  it('rejects a path outside /images/', () => {
    expect(localImagePathSchema.safeParse('/assets/logo.svg').success).toBe(false);
  });
});

describe('hexColorSchema', () => {
  it('accepts a 6-digit hex color', () => {
    expect(hexColorSchema.safeParse('#1a2b3c').success).toBe(true);
  });
  it('rejects a non-hex value', () => {
    expect(hexColorSchema.safeParse('terracotta').success).toBe(false);
  });
});

describe('timeHHMMSchema', () => {
  it('accepts a valid 24-hour time', () => {
    expect(timeHHMMSchema.safeParse('17:30').success).toBe(true);
  });
  it('rejects an out-of-range hour', () => {
    expect(timeHHMMSchema.safeParse('25:00').success).toBe(false);
  });
});

describe('openingHoursDaySchema', () => {
  it('accepts a closed day with no times', () => {
    expect(openingHoursDaySchema.safeParse({ day: 'sun', closed: true }).success).toBe(true);
  });
  it('rejects an open day missing open/close', () => {
    expect(openingHoursDaySchema.safeParse({ day: 'mon', closed: false }).success).toBe(false);
  });
  it('rejects open time not before close time', () => {
    const result = openingHoursDaySchema.safeParse({
      day: 'mon',
      closed: false,
      open: '18:00',
      close: '09:00',
    });
    expect(result.success).toBe(false);
  });
});

describe('addressSchema', () => {
  it('rejects a country code that is not 2 letters', () => {
    const result = addressSchema.safeParse({
      streetAddress: '1 Main St',
      addressLocality: 'Anytown',
      addressRegion: 'CO',
      postalCode: '80202',
      addressCountry: 'USA',
    });
    expect(result.success).toBe(false);
  });
});

describe('checkUniqueIds', () => {
  it('flags a duplicate id with a message naming it', () => {
    const schema = z
      .array(z.object({ id: idSchema, name: z.string() }))
      .superRefine((items, ctx) => checkUniqueIds(items, ctx));

    const result = schema.safeParse([
      { id: 'burger', name: 'Burger' },
      { id: 'burger', name: 'Cheeseburger' },
    ]);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('burger');
    }
  });
});
