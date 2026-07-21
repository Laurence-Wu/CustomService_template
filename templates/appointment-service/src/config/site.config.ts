import { serviceConfigSchema, type ServiceConfig } from './site.schema';
import { services } from '../data/services.data';
import { reviews } from '../data/reviews.data';

/**
 * FICTIONAL CONCEPT DEMO — "Steady Hands Barbershop" is not a real business. Every phone
 * number, email address, address, and social handle below is a placeholder; replace all of
 * them with a real client's actual details before this template is ever deployed for a
 * paying customer.
 */
const siteUrl = process.env.PUBLIC_SITE_URL ?? 'https://example.com';

const rawConfig: ServiceConfig = {
  businessName: 'Steady Hands Barbershop',
  legalName: 'Steady Hands Barbershop LLC',
  shortDescription:
    'A classic barbershop for haircuts, beard trims, and hot towel shaves in Elmhurst.',
  fullDescription:
    'Steady Hands is a walk-in-friendly barbershop with two chairs, a straight razor, and no ' +
    "interest in upselling you on products you don't need. Come in for a clean, consistent cut, " +
    'a beard trim, or the full hot towel shave if you have the extra twenty minutes.',
  businessType: 'Barbershop',
  publicPhone: '+1 (555) 042-7731',
  publicEmail: 'book@steadyhandsbarbershop.example.com',
  websiteUrl: siteUrl,
  primaryCallToAction: {
    label: 'Book an appointment',
    href: 'https://booking.example.com/steady-hands',
  },
  address: {
    streetAddress: '212 Elm St',
    addressLocality: 'Elmhurst',
    addressRegion: 'CO',
    postalCode: '80203',
    addressCountry: 'US',
  },
  timezone: 'America/Denver',
  openingHours: [
    { day: 'mon', closed: true },
    { day: 'tue', closed: false, open: '09:00', close: '18:00' },
    { day: 'wed', closed: false, open: '09:00', close: '18:00' },
    { day: 'thu', closed: false, open: '09:00', close: '18:00' },
    { day: 'fri', closed: false, open: '09:00', close: '19:00' },
    { day: 'sat', closed: false, open: '08:00', close: '16:00' },
    { day: 'sun', closed: true },
  ],
  socialLinks: [
    // Placeholder handles — replace before a real client launch.
    { platform: 'instagram', url: 'https://instagram.com/steadyhandsbarbershop' },
    { platform: 'facebook', url: 'https://facebook.com/steadyhandsbarbershop' },
  ],
  bookingUrl: 'https://booking.example.com/steady-hands',
  priceRange: '$$',
  logo: '/images/logo.svg',
  socialPreviewImage: '/images/social-preview.jpg',
  theme: {
    colorPrimary: '#1F3B4D',
    colorSecondary: '#12232E',
    colorAccent: '#C9A227',
    colorBackground: '#F5F6F7',
    colorForeground: '#1A1A1A',
  },
  seo: {
    title: 'Steady Hands Barbershop | Haircuts & Shaves in Elmhurst',
    description:
      'Steady Hands Barbershop offers haircuts, beard trims, and hot towel shaves in Elmhurst. ' +
      'Book an appointment or walk in.',
    canonicalUrl: siteUrl,
  },
  structuredDataType: 'HairSalon',
  services,
  reviews,
  process: [
    {
      title: 'Book or walk in',
      description: "Reserve a time online, or walk in and we'll fit you in when we can.",
    },
    {
      title: 'Check in at the chair',
      description: "Let us know what you're after — a trim, a change, or your usual.",
    },
    {
      title: 'Get your cut',
      description: 'Straight-razor line-ups and hot towel finishes available on request.',
    },
    {
      title: 'Rebook before you leave',
      description: 'Grab your next slot on the way out if you want to keep a regular schedule.',
    },
  ],
  serviceAreaNote:
    'Steady Hands is a walk-in shopfront in Elmhurst — no mobile service, no travel fees.',
};

export const siteConfig: ServiceConfig = serviceConfigSchema.parse(rawConfig);
