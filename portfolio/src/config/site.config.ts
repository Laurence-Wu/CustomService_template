import { portfolioConfigSchema, type PortfolioConfig } from './site.schema';
import { packages } from '../data/packages.data';

/**
 * "Fieldstone Web Studio" is the fictional identity for this starter kit's own portfolio site.
 * Replace every placeholder value below (phone, email, social handles, demo URLs) with real
 * ones before this site is deployed for real.
 */
const siteUrl = process.env.PUBLIC_SITE_URL ?? 'https://example.com';

// Demo URLs are configurable independently of the portfolio's own domain, since the two demo
// templates are separate Cloudflare Workers deployments. They default to placeholders until
// templates/restaurant and templates/appointment-service are actually deployed somewhere.
const restaurantDemoUrl =
  process.env.PUBLIC_RESTAURANT_DEMO_URL ?? 'https://example.com/restaurant-demo';
const serviceDemoUrl = process.env.PUBLIC_SERVICE_DEMO_URL ?? 'https://example.com/service-demo';

const rawConfig: PortfolioConfig = {
  businessName: 'Fieldstone Web Studio',
  legalName: 'Fieldstone Web Studio LLC',
  shortDescription: 'A real business website, built and launched in 72 hours.',
  fullDescription:
    'Fieldstone Web Studio runs a fixed-scope, fixed-price website sprint for local restaurants, ' +
    'food carts, and appointment-based service businesses. No months-long redesign process, no ' +
    'open-ended scope — a working, fast, accessible website built from a proven template and ' +
    'launched on Cloudflare in three days.',
  businessType: 'Web design & development studio',
  publicPhone: '+1 (555) 077-9142',
  publicEmail: 'hello@fieldstonewebstudio.example.com',
  websiteUrl: siteUrl,
  primaryCallToAction: {
    label: 'Request a free audit',
    href: '#contact',
  },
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
  socialLinks: [
    // Placeholder handles — replace before a real launch.
    { platform: 'x', url: 'https://x.com/fieldstonewebstudio' },
  ],
  logo: '/images/logo.svg',
  socialPreviewImage: '/images/social-preview.jpg',
  theme: {
    colorPrimary: '#0E7C86',
    colorSecondary: '#0B2B33',
    colorAccent: '#F2A93B',
    colorBackground: '#FAFAF9',
    colorForeground: '#111827',
  },
  seo: {
    title: 'Fieldstone Web Studio | 72-Hour Website Sprint',
    description:
      'Fieldstone Web Studio builds and launches a real local-business website in 72 hours — ' +
      'fixed scope, fixed price, no surprises.',
    canonicalUrl: siteUrl,
  },
  structuredDataType: 'ProfessionalService',
  packages,
  demoLinks: {
    restaurantDemoUrl,
    serviceDemoUrl,
  },
};

export const siteConfig: PortfolioConfig = portfolioConfigSchema.parse(rawConfig);
