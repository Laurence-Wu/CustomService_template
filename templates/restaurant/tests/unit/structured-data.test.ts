import { describe, expect, it } from 'vitest';
import { buildRestaurantJsonLd } from '../../src/lib/structured-data';
import { siteConfig } from '../../src/config/site.config';

describe('buildRestaurantJsonLd', () => {
  const jsonLd = buildRestaurantJsonLd(siteConfig);

  it('produces valid, serializable JSON', () => {
    expect(() => JSON.parse(JSON.stringify(jsonLd))).not.toThrow();
  });

  it('uses the configured structuredDataType', () => {
    expect(jsonLd['@type']).toBe(siteConfig.structuredDataType);
  });

  it('matches the configured business name and phone', () => {
    expect(jsonLd.name).toBe(siteConfig.businessName);
    expect(jsonLd.telephone).toBe(siteConfig.publicPhone);
  });

  it('never emits a fabricated aggregateRating, review, or award', () => {
    expect(jsonLd).not.toHaveProperty('aggregateRating');
    expect(jsonLd).not.toHaveProperty('review');
    expect(jsonLd).not.toHaveProperty('award');
  });

  it('only includes openingHoursSpecification entries for open days', () => {
    const spec = jsonLd.openingHoursSpecification as Array<{ dayOfWeek: string }>;
    const closedDayCount = siteConfig.openingHours.filter((d) => d.closed).length;
    expect(spec.length).toBe(siteConfig.openingHours.length - closedDayCount);
  });
});
