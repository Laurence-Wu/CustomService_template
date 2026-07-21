import { z } from 'zod';
import { businessSchemaBase, checkUniqueIds, idSchema } from './common.schema';

export const serviceItemSchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(80),
  shortDescription: z.string().min(10).max(160),
  longDescription: z.string().max(600).optional(),
  startingPrice: z.number().nonnegative({ error: 'startingPrice must be 0 or greater' }).optional(),
  durationMinutes: z.number().int().positive().max(480).optional(),
  bookingUrl: z.url().optional(),
  featured: z.boolean().default(false),
  image: z
    .string()
    .regex(/^\/images\/[\w./-]+\.(?:png|jpe?g|webp|avif|svg)$/i, {
      error: 'Must be a local path under /images/ (no remote URLs)',
    })
    .optional(),
});
export type ServiceItem = z.infer<typeof serviceItemSchema>;

export const servicesSchema = z.array(serviceItemSchema).min(1).superRefine(checkUniqueIds);

export const reviewSchema = z.object({
  id: idSchema,
  authorName: z.string().min(1).max(80),
  rating: z.number().min(1).max(5),
  text: z.string().min(10).max(500),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Date must be YYYY-MM-DD' }),
  source: z.enum(['google', 'yelp', 'facebook', 'direct']).optional(),
});
export type Review = z.infer<typeof reviewSchema>;

export const processStepSchema = z.object({
  title: z.string().min(1).max(60),
  description: z.string().min(1).max(200),
});

const STRUCTURED_DATA_TYPE_ALLOWLIST = [
  'HairSalon',
  'BeautySalon',
  'ProfessionalService',
  'LocalBusiness',
] as const;

export const serviceConfigSchema = businessSchemaBase.extend({
  structuredDataType: z.enum(STRUCTURED_DATA_TYPE_ALLOWLIST),
  services: servicesSchema,
  reviews: z.array(reviewSchema).max(20).optional(),
  process: z.array(processStepSchema).min(2).max(6),
  serviceAreaNote: z.string().min(10).max(200),
});

export type ServiceConfig = z.infer<typeof serviceConfigSchema>;

export const siteConfigSchema = serviceConfigSchema;
export type SiteConfig = ServiceConfig;
