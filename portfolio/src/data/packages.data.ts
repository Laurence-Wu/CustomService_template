import type { PackageOption } from '../config/site.schema';

export const packages: PackageOption[] = [
  {
    id: 'essentials-sprint',
    name: 'Essentials Sprint',
    priceDisplay: '$1,200 flat',
    turnaroundDays: 3,
    features: [
      '1–3 page static site (home, plus a menu/services page and contact info)',
      'Mobile-responsive design from the matching template',
      'Basic on-page SEO (titles, descriptions, sitemap)',
      'Static contact info section (phone, email, hours)',
    ],
    featured: false,
  },
  {
    id: 'full-sprint',
    name: 'Full Sprint',
    priceDisplay: '$2,400 flat',
    turnaroundDays: 3,
    features: [
      'Everything in Essentials, plus a working contact form with spam protection',
      'Up to 6 pages of content',
      'Structured data (JSON-LD) matched to your business type',
      'One round of revisions before launch',
    ],
    featured: true,
  },
  {
    id: 'sprint-plus-care-plan',
    name: 'Sprint + Care Plan',
    priceDisplay: '$2,400 + $150/month',
    turnaroundDays: 3,
    features: [
      'Everything in the Full Sprint',
      'Monthly content updates (hours, menu/services, photos)',
      'Uptime and form-delivery monitoring',
      'Priority email support',
    ],
    featured: false,
  },
];
