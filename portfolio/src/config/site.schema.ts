import { z } from 'zod';
import { businessSchemaBase, checkUniqueIds, idSchema } from './common.schema';

export const packageSchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(60),
  priceDisplay: z.string().min(1).max(40),
  turnaroundDays: z.number().int().positive().max(90),
  features: z.array(z.string().min(1).max(160)).min(1).max(12),
  featured: z.boolean().default(false),
});
export type PackageOption = z.infer<typeof packageSchema>;

export const demoLinksSchema = z.object({
  restaurantDemoUrl: z.url({ error: 'restaurantDemoUrl must be a valid absolute URL' }),
  serviceDemoUrl: z.url({ error: 'serviceDemoUrl must be a valid absolute URL' }),
});

export const portfolioConfigSchema = businessSchemaBase.extend({
  structuredDataType: z.literal('ProfessionalService'),
  packages: z.array(packageSchema).min(1).superRefine(checkUniqueIds),
  demoLinks: demoLinksSchema,
});

export type PortfolioConfig = z.infer<typeof portfolioConfigSchema>;

export const siteConfigSchema = portfolioConfigSchema;
export type SiteConfig = PortfolioConfig;
