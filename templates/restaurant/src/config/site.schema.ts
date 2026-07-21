import { z } from 'zod';
import {
  addressSchema,
  businessSchemaBase,
  checkUniqueIds,
  dayOfWeekSchema,
  idSchema,
  localImagePathSchema,
} from './common.schema';

export const dietaryTagSchema = z.enum([
  'vegetarian',
  'vegan',
  'gluten-free',
  'spicy',
  'contains-nuts',
]);

export const menuItemSchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(80),
  description: z.string().max(300).optional(),
  price: z.number().nonnegative({ error: 'Price must be 0 or greater' }),
  category: z.string().min(1).max(60),
  image: localImagePathSchema.optional(),
  dietaryTags: z.array(dietaryTagSchema).max(6).optional(),
  featured: z.boolean().default(false),
  availabilityNote: z.string().max(120).optional(),
});
export type MenuItem = z.infer<typeof menuItemSchema>;

export const menuSchema = z.array(menuItemSchema).min(1).superRefine(checkUniqueIds);

export const weeklyScheduleEntrySchema = z.object({
  day: dayOfWeekSchema,
  location: z.string().min(1).max(120),
  address: addressSchema.optional(),
});

const STRUCTURED_DATA_TYPE_ALLOWLIST = [
  'Restaurant',
  'CafeOrCoffeeShop',
  'FastFoodRestaurant',
  'FoodEstablishment',
] as const;

export const restaurantConfigSchema = businessSchemaBase
  .extend({
    locationMode: z.enum(['fixed', 'weekly-schedule']),
    weeklySchedule: z.array(weeklyScheduleEntrySchema).optional(),
    structuredDataType: z.enum(STRUCTURED_DATA_TYPE_ALLOWLIST),
    menu: menuSchema,
  })
  .refine(
    (cfg) => cfg.locationMode !== 'weekly-schedule' || (cfg.weeklySchedule?.length ?? 0) > 0,
    {
      error: 'weeklySchedule must be a non-empty array when locationMode is "weekly-schedule"',
      path: ['weeklySchedule'],
    },
  )
  .refine((cfg) => cfg.locationMode !== 'fixed' || cfg.address !== undefined, {
    error: 'address is required when locationMode is "fixed"',
    path: ['address'],
  });

export type RestaurantConfig = z.infer<typeof restaurantConfigSchema>;

export const siteConfigSchema = restaurantConfigSchema;
export type SiteConfig = RestaurantConfig;
