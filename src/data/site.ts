/**
 * Single source of truth for business facts. Everything a staff member might
 * need to change without touching a component lives here or in menu.json.
 *
 * Hours and the phone number were transcribed from client-supplied material
 * in the design handoff and should be confirmed with the owner before launch.
 */

export const site = {
  name: 'Gyro Boss',
  tagline: 'Mediterranean Grill',
  description:
    'Gyro Boss is a Mediterranean and Middle Eastern grill in Lake Forest Park, WA. ' +
    'Gyro, shawarma, kabab, kufta, falafel, hummus and baklava — carved off the spit, ' +
    'grilled over fire, wrapped in warm pita.',

  phone: {
    display: '(206) 913-2931',
    /** E.164-ish href target, matching the design handoff. */
    href: 'tel:12069132931',
  },

  address: {
    street: '17171 Bothell Way NE',
    locality: 'Lake Forest Park',
    region: 'WA',
    postalCode: '98155',
    country: 'US',
    /** Used in the menu bar meta line and the footer legal bar. */
    get oneLine(): string {
      return `${this.street}, ${this.locality}, ${this.region} ${this.postalCode}`;
    },
    directionsUrl:
      'https://maps.apple.com/?q=17171+Bothell+Way+NE+Lake+Forest+Park+WA+98155',
  },

  /**
   * Third-party ordering provider. Every "Order Online" instance points here.
   *
   * Open decision from the handoff: if the provider ever supports per-item deep
   * links, point the menu "+" buttons at those instead of the demo counter.
   */
  orderUrl: 'https://www.gyrobosslfp.com/order',

  social: [
    { label: 'Facebook', href: 'https://www.facebook.com/Gyro-Boss-104681844989175/' },
    { label: 'Yelp', href: 'https://www.yelp.com/biz/gyro-boss-lake-forest-park-4' },
  ],

  nav: [
    { label: 'Menu', href: '#menu' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Visit', href: '#visit' },
  ],

  hours: {
    business: [
      { days: 'Mon – Thu', time: '10:00 AM – 8:00 PM' },
      { days: 'Fri & Sat', time: '10:00 AM – 9:00 PM' },
      { days: 'Sun', time: '10:00 AM – 8:00 PM' },
    ],
    carryout: [
      { days: 'Mon – Thu', time: '11:00 AM – 7:30 PM' },
      { days: 'Fri & Sat', time: '11:00 AM – 8:30 PM' },
      { days: 'Sun', time: '11:00 AM – 7:00 PM' },
    ],
  },

  /** Structured-data opening hours, derived from `hours.business`. */
  openingHoursSpec: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '10:00', closes: '20:00' },
    { days: ['Friday', 'Saturday'], opens: '10:00', closes: '21:00' },
    { days: ['Sunday'], opens: '10:00', closes: '20:00' },
  ],
} as const;

export type Site = typeof site;
