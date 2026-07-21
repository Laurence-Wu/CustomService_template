import type { Review } from '../config/site.schema';

/**
 * Empty on purpose. This is a fictional concept demo with no real customers, so there are no
 * real reviews to show — inventing some would violate this project's "no fake testimonials,
 * ratings, or reviews" rule. When a real client fills this in with their actual reviews, the
 * Reviews section on the homepage renders them automatically; until then it shows an honest
 * placeholder explaining that.
 */
export const reviews: Review[] = [];
