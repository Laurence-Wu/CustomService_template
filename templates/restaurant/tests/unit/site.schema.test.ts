import { describe, expect, it } from 'vitest';
import { menuSchema, restaurantConfigSchema } from '../../src/config/site.schema';

const baseFields = {
  businessName: 'Test Cart',
  shortDescription: 'A short description of the test cart for testing purposes.',
  fullDescription: 'A much longer description of the test cart, well over thirty characters long.',
  businessType: 'Food cart',
  publicPhone: '+1 (555) 018-2044',
  publicEmail: 'hello@example.com',
  websiteUrl: 'https://example.com',
  primaryCallToAction: { label: 'Order Now', href: 'https://order.example.com' },
  timezone: 'America/Denver',
  openingHours: [
    { day: 'mon', closed: true },
    { day: 'tue', closed: false, open: '11:00', close: '19:00' },
    { day: 'wed', closed: false, open: '11:00', close: '19:00' },
    { day: 'thu', closed: false, open: '11:00', close: '19:00' },
    { day: 'fri', closed: false, open: '11:00', close: '19:00' },
    { day: 'sat', closed: false, open: '11:00', close: '19:00' },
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
    title: 'Test Cart | A Great Food Cart',
    description: 'Test Cart is a wonderful mobile kitchen serving the test district daily.',
    canonicalUrl: 'https://example.com',
  },
  structuredDataType: 'FoodEstablishment' as const,
  menu: [{ id: 'burger', name: 'Burger', price: 8, category: 'Mains', featured: false }],
};

describe('restaurantConfigSchema', () => {
  it('accepts a complete valid weekly-schedule config', () => {
    const result = restaurantConfigSchema.safeParse({
      ...baseFields,
      locationMode: 'weekly-schedule',
      weeklySchedule: [{ day: 'tue', location: 'Downtown Plaza' }],
    });
    expect(result.success).toBe(true);
  });

  it('rejects weekly-schedule locationMode with an empty weeklySchedule', () => {
    const result = restaurantConfigSchema.safeParse({
      ...baseFields,
      locationMode: 'weekly-schedule',
      weeklySchedule: [],
    });
    expect(result.success).toBe(false);
  });

  it('accepts fixed locationMode when an address is supplied', () => {
    const result = restaurantConfigSchema.safeParse({
      ...baseFields,
      locationMode: 'fixed',
      address: {
        streetAddress: '1 Main St',
        addressLocality: 'Anytown',
        addressRegion: 'CO',
        postalCode: '80202',
        addressCountry: 'US',
      },
    });
    expect(result.success).toBe(true);
  });

  it('rejects fixed locationMode with no address', () => {
    const result = restaurantConfigSchema.safeParse({
      ...baseFields,
      locationMode: 'fixed',
    });
    expect(result.success).toBe(false);
  });

  it('rejects a structuredDataType outside the allowlist', () => {
    const result = restaurantConfigSchema.safeParse({
      ...baseFields,
      locationMode: 'weekly-schedule',
      weeklySchedule: [{ day: 'tue', location: 'Downtown Plaza' }],
      structuredDataType: 'Hospital',
    });
    expect(result.success).toBe(false);
  });
});

describe('menuSchema', () => {
  const item = { id: 'burger', name: 'Burger', price: 8, category: 'Mains', featured: false };

  it('accepts a valid menu', () => {
    expect(menuSchema.safeParse([item]).success).toBe(true);
  });

  it('rejects a negative price', () => {
    const result = menuSchema.safeParse([{ ...item, price: -1 }]);
    expect(result.success).toBe(false);
  });

  it('rejects duplicate ids', () => {
    const result = menuSchema.safeParse([item, { ...item, name: 'Cheeseburger' }]);
    expect(result.success).toBe(false);
  });

  it('rejects an empty menu', () => {
    expect(menuSchema.safeParse([]).success).toBe(false);
  });
});
