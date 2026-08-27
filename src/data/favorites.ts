/**
 * "The House Favorites" — the three cards above the menu.
 * Copy and prices are fixed by the design handoff; images are imported so
 * Astro can optimize and hash them.
 */

import gyroPita from '../assets/images/gyro-pita.png';
import falafelSalad from '../assets/images/falafel-salad-lg.png';
import kuftaPlate from '../assets/images/kufta-plate.png';

export const favorites = [
  {
    image: gyroPita,
    alt: 'Gyro sandwich wrapped in warm pita',
    title: 'Gyro Sandwich',
    price: '9.99',
    description:
      'Traditional lamb & beef or chicken gyro with tomatoes, lettuce, cucumbers and tzatziki, wrapped in warm pita.',
  },
  {
    image: falafelSalad,
    alt: 'Falafel served over Greek salad',
    title: 'Falafel Salad',
    price: '13.99',
    description: 'Falafel served over Greek salad with tahini sauce and hummus.',
  },
  {
    image: kuftaPlate,
    alt: 'Kabab plate over basmati rice with pita and Greek salad',
    title: 'Kabab Plate',
    price: '18.99',
    description:
      'Lamb and beef or chicken kebab over basmati rice with tahini garlic sauce, pita and Greek salad.',
  },
] as const;
