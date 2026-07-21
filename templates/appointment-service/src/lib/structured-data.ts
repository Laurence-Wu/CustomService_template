import type { DayOfWeek } from '../config/common.schema';
import type { ServiceConfig } from '../config/site.schema';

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
 * Builds LocalBusiness/HairSalon JSON-LD that matches exactly what's rendered on the page: no
 * aggregateRating, review, or award — those would be fabricated claims this project refuses to
 * generate, even though `reviews` is a supported (currently empty) config field.
 */
export function buildServiceJsonLd(config: ServiceConfig): Record<string, unknown> {
  const openingHoursSpecification = config.openingHours
    .filter((d) => !d.closed && d.open && d.close)
    .map((d) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SCHEMA_DAY[d.day],
      opens: d.open,
      closes: d.close,
    }));

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': config.structuredDataType,
    name: config.businessName,
    description: config.shortDescription,
    telephone: config.publicPhone,
    email: config.publicEmail,
    url: config.websiteUrl,
    image: new URL(config.socialPreviewImage, config.websiteUrl).toString(),
    openingHoursSpecification,
    makesOffer: config.services.map((service) => ({
      '@type': 'Offer',
      name: service.name,
      ...(service.startingPrice !== undefined
        ? {
            priceSpecification: {
              '@type': 'PriceSpecification',
              price: service.startingPrice,
              priceCurrency: 'USD',
            },
          }
        : {}),
    })),
  };

  if (config.priceRange) {
    jsonLd.priceRange = config.priceRange;
  }

  if (config.address) {
    jsonLd.address = {
      '@type': 'PostalAddress',
      streetAddress: config.address.streetAddress,
      addressLocality: config.address.addressLocality,
      addressRegion: config.address.addressRegion,
      postalCode: config.address.postalCode,
      addressCountry: config.address.addressCountry,
    };
  }

  if (config.coordinates) {
    jsonLd.geo = {
      '@type': 'GeoCoordinates',
      latitude: config.coordinates.lat,
      longitude: config.coordinates.lng,
    };
  }

  return jsonLd;
}
