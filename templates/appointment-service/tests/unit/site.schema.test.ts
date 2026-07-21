import { describe, expect, it } from 'vitest';
import { servicesSchema, serviceConfigSchema } from '../../src/config/site.schema';

const baseFields = {
  businessName: 'Test Barbershop',
  shortDescription: 'A short description of the test barbershop for testing purposes.',
  fullDescription: 'A much longer description of the test barbershop, well over thirty characters.',
  businessType: 'Barbershop',
  publicPhone: '+1 (555) 042-7731',
  publicEmail: 'hello@example.com',
  websiteUrl: 'https://example.com',
  primaryCallToAction: { label: 'Book Now', href: 'https://booking.example.com' },
  address: {
    streetAddress: '1 Main St',
    addressLocality: 'Anytown',
    addressRegion: 'CO',
    postalCode: '80202',
    addressCountry: 'US',
  },
  timezone: 'America/Denver',
  openingHours: [
    { day: 'mon', closed: true },
    { day: 'tue', closed: false, open: '09:00', close: '18:00' },
    { day: 'wed', closed: false, open: '09:00', close: '18:00' },
    { day: 'thu', closed: false, open: '09:00', close: '18:00' },
    { day: 'fri', closed: false, open: '09:00', close: '18:00' },
    { day: 'sat', closed: false, open: '09:00', close: '16:00' },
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
    title: 'Test Barbershop | Haircuts and Shaves',
    description: 'Test Barbershop is a wonderful place to get a haircut in the test district.',
    canonicalUrl: 'https://example.com',
  },
  structuredDataType: 'HairSalon' as const,
  services: [
    {
      id: 'haircut',
      name: 'Haircut',
      shortDescription: 'A classic haircut.',
      startingPrice: 25,
      featured: false,
    },
  ],
  process: [
    { title: 'Book', description: 'Book an appointment.' },
    { title: 'Cut', description: 'Get your cut.' },
  ],
  serviceAreaNote: 'A fixed shopfront location, no mobile service.',
};

describe('serviceConfigSchema', () => {
  it('accepts a complete valid config', () => {
    expect(serviceConfigSchema.safeParse(baseFields).success).toBe(true);
  });

  it('rejects a structuredDataType outside the allowlist', () => {
    const result = serviceConfigSchema.safeParse({ ...baseFields, structuredDataType: 'Hospital' });
    expect(result.success).toBe(false);
  });

  it('rejects fewer than 2 process steps', () => {
    const result = serviceConfigSchema.safeParse({
      ...baseFields,
      process: [baseFields.process[0]],
    });
    expect(result.success).toBe(false);
  });

  it('rejects an empty services array', () => {
    const result = serviceConfigSchema.safeParse({ ...baseFields, services: [] });
    expect(result.success).toBe(false);
  });
});

describe('servicesSchema', () => {
  const item = {
    id: 'haircut',
    name: 'Haircut',
    shortDescription: 'A classic haircut.',
    startingPrice: 25,
    featured: false,
  };

  it('accepts a valid services array', () => {
    expect(servicesSchema.safeParse([item]).success).toBe(true);
  });

  it('rejects a negative startingPrice', () => {
    const result = servicesSchema.safeParse([{ ...item, startingPrice: -5 }]);
    expect(result.success).toBe(false);
  });

  it('rejects duplicate ids', () => {
    const result = servicesSchema.safeParse([item, { ...item, name: 'Haircut 2' }]);
    expect(result.success).toBe(false);
  });

  it('accepts a service with no startingPrice at all (price is optional)', () => {
    const { startingPrice: _drop, ...withoutPrice } = item;
    expect(servicesSchema.safeParse([withoutPrice]).success).toBe(true);
  });
});
