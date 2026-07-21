import { describe, expect, it } from 'vitest';
import { packageSchema, portfolioConfigSchema } from '../../src/config/site.schema';

const basePackage = {
  id: 'essentials-sprint',
  name: 'Essentials Sprint',
  priceDisplay: '$1,200 flat',
  turnaroundDays: 3,
  features: ['A working website'],
};

const baseFields = {
  businessName: 'Test Studio',
  shortDescription: 'A short description of the test studio for testing purposes.',
  fullDescription:
    'A much longer description of the test studio, well over thirty characters long.',
  businessType: 'Web design studio',
  publicPhone: '+1 (555) 077-9142',
  publicEmail: 'hello@example.com',
  websiteUrl: 'https://example.com',
  primaryCallToAction: { label: 'Request an audit', href: '#contact' },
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
    title: 'Test Studio | Web Design',
    description: 'Test Studio builds websites for local businesses in the test district.',
    canonicalUrl: 'https://example.com',
  },
  structuredDataType: 'ProfessionalService' as const,
  packages: [basePackage],
  demoLinks: {
    restaurantDemoUrl: 'https://example.com/restaurant-demo',
    serviceDemoUrl: 'https://example.com/service-demo',
  },
};

describe('portfolioConfigSchema', () => {
  it('accepts a complete valid config', () => {
    expect(portfolioConfigSchema.safeParse(baseFields).success).toBe(true);
  });

  it('rejects an empty packages array', () => {
    const result = portfolioConfigSchema.safeParse({ ...baseFields, packages: [] });
    expect(result.success).toBe(false);
  });

  it('rejects duplicate package ids', () => {
    const result = portfolioConfigSchema.safeParse({
      ...baseFields,
      packages: [basePackage, { ...basePackage, name: 'Duplicate' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid demoLinks URL', () => {
    const result = portfolioConfigSchema.safeParse({
      ...baseFields,
      demoLinks: {
        restaurantDemoUrl: 'not a url',
        serviceDemoUrl: 'https://example.com/service-demo',
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects a structuredDataType other than ProfessionalService', () => {
    const result = portfolioConfigSchema.safeParse({
      ...baseFields,
      structuredDataType: 'LocalBusiness',
    });
    expect(result.success).toBe(false);
  });
});

describe('packageSchema', () => {
  it('accepts a valid package', () => {
    expect(packageSchema.safeParse(basePackage).success).toBe(true);
  });

  it('rejects a package with no features', () => {
    const result = packageSchema.safeParse({ ...basePackage, features: [] });
    expect(result.success).toBe(false);
  });

  it('rejects a non-positive turnaroundDays', () => {
    const result = packageSchema.safeParse({ ...basePackage, turnaroundDays: 0 });
    expect(result.success).toBe(false);
  });
});
