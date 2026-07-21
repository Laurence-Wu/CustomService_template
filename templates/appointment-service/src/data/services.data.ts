import type { ServiceItem } from '../config/site.schema';

export const services: ServiceItem[] = [
  {
    id: 'classic-haircut',
    name: 'Classic Haircut',
    shortDescription: 'A precise cut, tailored to how you actually style it day to day.',
    startingPrice: 28,
    durationMinutes: 30,
    featured: true,
  },
  {
    id: 'beard-trim',
    name: 'Beard Trim & Line-Up',
    shortDescription: 'Shape-up and clean edges for an already-grown beard.',
    startingPrice: 18,
    durationMinutes: 15,
    featured: false,
  },
  {
    id: 'hot-towel-shave',
    name: 'Hot Towel Straight-Razor Shave',
    shortDescription: 'A traditional straight-razor shave with hot towel prep.',
    longDescription:
      'Hot towel prep, pre-shave oil, straight-razor shave, and a cold towel finish. Takes about ' +
      'thirty minutes — worth setting aside the time.',
    startingPrice: 35,
    durationMinutes: 30,
    featured: false,
  },
  {
    id: 'cut-and-beard-combo',
    name: 'Cut & Beard Combo',
    shortDescription: 'A full haircut plus beard trim in one visit, at a combined price.',
    startingPrice: 42,
    durationMinutes: 45,
    featured: true,
    bookingUrl: 'https://booking.example.com/steady-hands/cut-and-beard-combo',
  },
  {
    id: 'kids-haircut',
    name: 'Kids Haircut (12 & under)',
    shortDescription: 'A relaxed, patient haircut for younger customers.',
    startingPrice: 20,
    durationMinutes: 20,
    featured: false,
  },
];
