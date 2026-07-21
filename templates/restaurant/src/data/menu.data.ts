import type { MenuItem } from '../config/site.schema';

/**
 * The full menu. Validated as part of site.config.ts's single `restaurantConfigSchema.parse(...)`
 * call — a bad price, duplicate id, or missing field here fails the build with a field-identifying
 * error message rather than failing silently at render time.
 */
export const menuItems: MenuItem[] = [
  {
    id: 'smoked-cheddar-melt',
    name: 'Smoked Cheddar Melt',
    description: 'Thick-cut sourdough, smoked cheddar, caramelized onions, calabrian chili aioli.',
    price: 9.5,
    category: 'Sandwiches',
    dietaryTags: ['vegetarian'],
    featured: true,
  },
  {
    id: 'griddled-turkey-swiss',
    name: 'Griddled Turkey & Swiss',
    description: 'Roast turkey, swiss, whole-grain mustard, pressed on sourdough.',
    price: 10.5,
    category: 'Sandwiches',
    featured: false,
  },
  {
    id: 'charred-veggie-hoagie',
    name: 'Charred Veggie Hoagie',
    description:
      'Fire-charred peppers, zucchini, and onion with herb oil on a toasted hoagie roll.',
    price: 9.0,
    category: 'Sandwiches',
    dietaryTags: ['vegan'],
    featured: true,
  },
  {
    id: 'buffalo-cauliflower-wrap',
    name: 'Buffalo Cauliflower Wrap',
    description: 'Griddle-charred cauliflower, buffalo sauce, ranch, shredded lettuce.',
    price: 9.75,
    category: 'Sandwiches',
    dietaryTags: ['vegetarian', 'spicy'],
    featured: false,
  },
  {
    id: 'hand-cut-fries',
    name: 'Hand-Cut Fries',
    price: 4.5,
    category: 'Sides',
    dietaryTags: ['vegan', 'gluten-free'],
    featured: false,
  },
  {
    id: 'kettle-slaw',
    name: 'Kettle Slaw',
    price: 3.5,
    category: 'Sides',
    dietaryTags: ['vegan', 'gluten-free'],
    featured: false,
  },
  {
    id: 'smoked-paprika-popcorn',
    name: 'Smoked Paprika Popcorn',
    price: 3.0,
    category: 'Sides',
    dietaryTags: ['vegan', 'gluten-free'],
    featured: false,
  },
  {
    id: 'cold-brew-lemonade',
    name: 'Cold Brew Lemonade',
    price: 3.75,
    category: 'Drinks',
    dietaryTags: ['vegan', 'gluten-free'],
    featured: false,
  },
  {
    id: 'root-beer-float',
    name: 'Root Beer Float',
    price: 4.25,
    category: 'Drinks',
    dietaryTags: ['vegetarian'],
    featured: false,
  },
  {
    id: 'skillet-cookie',
    name: 'Skillet Cookie',
    description: 'A single griddle-baked cookie, served warm.',
    price: 5.0,
    category: 'Sweets',
    dietaryTags: ['vegetarian', 'contains-nuts'],
    availabilityNote: 'While supplies last — usually sells out by early evening.',
    featured: true,
  },
];
