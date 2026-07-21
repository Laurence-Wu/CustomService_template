import { restaurantConfigSchema, type RestaurantConfig } from './site.schema';
import { menuItems } from '../data/menu.data';

/**
 * FICTIONAL CONCEPT DEMO — "Rolling Skillet" is not a real business. Every phone
 * number, email address, and social handle below is a placeholder; replace all of
 * them with a real client's actual details before this template is ever deployed
 * for a paying customer.
 *
 * PUBLIC_SITE_URL is the same build-time env var read by astro.config.mjs — keeping
 * both in sync from one source avoids the canonical URL and the Astro `site` config
 * drifting apart.
 */
const siteUrl = process.env.PUBLIC_SITE_URL ?? 'https://example.com';

const rawConfig: RestaurantConfig = {
  businessName: 'Rolling Skillet',
  legalName: 'Rolling Skillet Mobile Kitchen LLC',
  shortDescription: 'Wood-fired grilled sandwiches and seasonal sides from a mobile kitchen cart.',
  fullDescription:
    'Rolling Skillet is a mobile kitchen cart built around one wood-fired griddle. We keep the ' +
    'menu short, change the sides with the season, and set up in a different corner of Rivertown ' +
    'most days of the week. No drive-through, no app-only specials — just a cart, a grill, and a ' +
    'short line of regulars.',
  businessType: 'Food cart / mobile kitchen',
  publicPhone: '+1 (555) 018-2044',
  publicEmail: 'hello@rollingskillet.example.com',
  websiteUrl: siteUrl,
  primaryCallToAction: {
    label: 'Order Ahead',
    href: 'https://order.example.com/rolling-skillet',
  },
  timezone: 'America/Denver',
  openingHours: [
    { day: 'mon', closed: true },
    { day: 'tue', closed: false, open: '11:00', close: '19:00' },
    { day: 'wed', closed: false, open: '11:00', close: '19:00' },
    { day: 'thu', closed: false, open: '11:00', close: '19:00' },
    { day: 'fri', closed: false, open: '11:00', close: '20:00' },
    { day: 'sat', closed: false, open: '11:00', close: '20:00' },
    { day: 'sun', closed: true },
  ],
  socialLinks: [
    // Placeholder handles — replace before a real client launch.
    { platform: 'instagram', url: 'https://instagram.com/rollingskilletcart' },
    { platform: 'facebook', url: 'https://facebook.com/rollingskilletcart' },
  ],
  orderingUrl: 'https://order.example.com/rolling-skillet',
  priceRange: '$$',
  logo: '/images/logo.svg',
  socialPreviewImage: '/images/social-preview.jpg',
  theme: {
    colorPrimary: '#C1440E',
    colorSecondary: '#3B2A20',
    colorAccent: '#D9A441',
    colorBackground: '#FBF3E7',
    colorForeground: '#2B211C',
  },
  seo: {
    title: 'Rolling Skillet | Wood-Fired Sandwich Cart',
    description:
      'Rolling Skillet is a mobile kitchen cart serving wood-fired grilled sandwiches, sides, and ' +
      'drinks across Rivertown, Tuesday through Saturday.',
    canonicalUrl: siteUrl,
  },
  locationMode: 'weekly-schedule',
  weeklySchedule: [
    { day: 'tue', location: 'Downtown Business Plaza — 100 Market St, Rivertown' },
    { day: 'wed', location: 'Downtown Business Plaza — 100 Market St, Rivertown' },
    { day: 'thu', location: 'Riverside Park Lot — 250 River Rd, Rivertown' },
    { day: 'fri', location: 'Oak & Vine Brewery — 88 Barrel Ln, Rivertown' },
    { day: 'sat', location: 'Rivertown Farmers Market — 400 Harvest Ave, Rivertown' },
  ],
  structuredDataType: 'FoodEstablishment',
  menu: menuItems,
};

export const siteConfig: RestaurantConfig = restaurantConfigSchema.parse(rawConfig);
