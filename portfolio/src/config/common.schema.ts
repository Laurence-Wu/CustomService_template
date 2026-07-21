import { z } from 'zod';

/**
 * Shared primitives and the common business schema used by this project's own
 * site.schema.ts. This file is intentionally duplicated (not imported from a shared
 * package) across templates/restaurant, templates/appointment-service, and portfolio —
 * see the repository README for why there is no shared runtime package.
 */

export const idSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
  error: 'ID must be lowercase kebab-case, e.g. "grilled-cheese"',
});

export const phoneDisplaySchema = z.string().regex(/^[0-9+()\-.\s]{7,20}$/, {
  error: 'Phone must contain only digits, spaces, and + ( ) - . characters, 7-20 characters long',
});

export const localImagePathSchema = z
  .string()
  .regex(/^\/images\/[\w./-]+\.(?:png|jpe?g|webp|avif|svg)$/i, {
    error:
      'Must be a local path under /images/ ending in .png, .jpg, .jpeg, .webp, .avif, or .svg (no remote URLs)',
  });

export const hexColorSchema = z.string().regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, {
  error: 'Must be a hex color like #1a2b3c or #abc',
});

export const timeHHMMSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: 'Time must be 24-hour HH:MM, e.g. 09:00 or 17:30' });

export const dayOfWeekSchema = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
export type DayOfWeek = z.infer<typeof dayOfWeekSchema>;

export const openingHoursDaySchema = z
  .object({
    day: dayOfWeekSchema,
    closed: z.boolean().default(false),
    open: timeHHMMSchema.optional(),
    close: timeHHMMSchema.optional(),
  })
  .refine((d) => d.closed || (d.open !== undefined && d.close !== undefined), {
    error: 'open and close are required unless closed is true',
    path: ['open'],
  })
  .refine((d) => d.closed || d.open === undefined || d.close === undefined || d.open < d.close, {
    error: 'open time must be earlier than close time',
    path: ['close'],
  });

export const socialLinkSchema = z.object({
  platform: z.enum(['instagram', 'facebook', 'tiktok', 'x', 'youtube', 'google', 'yelp']),
  url: z.url({ error: 'Social link must be a valid absolute URL' }),
});

export const coordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const addressSchema = z.object({
  streetAddress: z.string().min(1).max(120),
  addressLocality: z.string().min(1).max(80),
  addressRegion: z.string().min(1).max(80),
  postalCode: z.string().min(1).max(20),
  addressCountry: z.string().length(2, { error: 'Use an ISO 3166-1 alpha-2 code, e.g. "US"' }),
});

export const themeTokensSchema = z.object({
  colorPrimary: hexColorSchema,
  colorSecondary: hexColorSchema,
  colorAccent: hexColorSchema,
  colorBackground: hexColorSchema,
  colorForeground: hexColorSchema,
});

export const businessSchemaBase = z.object({
  businessName: z.string().min(2).max(80),
  legalName: z.string().min(2).max(120).optional(),
  shortDescription: z
    .string()
    .min(10)
    .max(160, { error: 'Keep under 160 characters — reused as the meta description fallback' }),
  fullDescription: z.string().min(30).max(2000),
  businessType: z.string().min(2).max(60),
  publicPhone: phoneDisplaySchema,
  publicEmail: z.email({ error: 'publicEmail must be a valid email address' }),
  websiteUrl: z.url({ error: 'websiteUrl must be a valid absolute URL' }),
  primaryCallToAction: z.object({
    label: z.string().min(1).max(40),
    href: z.string().min(1),
  }),
  address: addressSchema.optional(),
  coordinates: coordinatesSchema.optional(),
  timezone: z.string().min(1).max(60),
  openingHours: z
    .array(openingHoursDaySchema)
    .length(7, { error: 'Must specify exactly 7 entries, one per day' }),
  socialLinks: z.array(socialLinkSchema).max(8),
  bookingUrl: z.url().optional(),
  orderingUrl: z.url().optional(),
  directionsUrl: z.url().optional(),
  priceRange: z.enum(['$', '$$', '$$$', '$$$$']).optional(),
  logo: localImagePathSchema,
  socialPreviewImage: localImagePathSchema,
  theme: themeTokensSchema,
  seo: z.object({
    title: z.string().min(10).max(60),
    description: z.string().min(50).max(160),
    canonicalUrl: z.url(),
  }),
});

export type BusinessBase = z.infer<typeof businessSchemaBase>;

/** Reusable superRefine helper: rejects duplicate `id` values in an array, naming the offender. */
export function checkUniqueIds<T extends { id: string }>(items: T[], ctx: z.RefinementCtx): void {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    if (seen.has(item.id)) {
      ctx.addIssue({
        code: 'custom',
        message: `Duplicate id "${item.id}" — every item needs a unique id`,
        path: [index, 'id'],
      });
    }
    seen.add(item.id);
  });
}
