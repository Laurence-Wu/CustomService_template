import type { DayOfWeek } from '../config/common.schema';
import type { PortfolioConfig } from '../config/site.schema';

const SCHEMA_DAY: Record<DayOfWeek, string> = {
  mon: 'https://schema.org/Monday',
  tue: 'https://schema.org/Tuesday',
  wed: 'https://schema.org/Wednesday',
  thu: 'https://schema.org/Thursday',
  fri: 'https://schema.org/Friday',
  sat: 'https://schema.org/Saturday',
  sun: 'https://schema.org/Sunday',
};

/**
 * Builds ProfessionalService JSON-LD matching exactly what's rendered on the page: no
 * aggregateRating, review, or award — this project has no real clients to fabricate any of that
 * from yet.
 */
export function buildPortfolioJsonLd(config: PortfolioConfig): Record<string, unknown> {
  const openingHoursSpecification = config.openingHours
    .filter((d) => !d.closed && d.open && d.close)
    .map((d) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SCHEMA_DAY[d.day],
      opens: d.open,
      closes: d.close,
    }));

  return {
    '@context': 'https://schema.org',
    '@type': config.structuredDataType,
    name: config.businessName,
    description: config.shortDescription,
    telephone: config.publicPhone,
    email: config.publicEmail,
    url: config.websiteUrl,
    image: new URL(config.socialPreviewImage, config.websiteUrl).toString(),
    openingHoursSpecification,
  };
}
