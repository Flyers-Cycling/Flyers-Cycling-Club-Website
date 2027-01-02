// Facts for the winter camp page (/winter-camp). Change camp details here, not in the page.
// The budget below is the board's planning estimate and isn't shown on the page; the page
// shows only pricePerPerson.
// Costs are the club's planning estimates, not quotes. Food assumes a volunteer cook crew
// buying in bulk: about $4 per breakfast, $6 per trail lunch, $10 per dinner, and $6 a day
// for snacks and electrolytes, plus 10% for big appetites.
import type { CampBudget } from '../lib/camp-budget';

export const winterCamp = {
  startDate: '2027-01-15',
  endDate: '2027-01-18',
  location: 'St. George, Utah',
  arrival: 'Friday, 7–9 PM',
  departure: 'Monday, on the road by about 2 PM',
  /** The schedule entry for camp (src/content/events/). */
  eventId: '07-winter-camp',
  /** Programs whose riders can come. */
  programs: ['xc', 'enduro'] as const,
  eligibility: 'Flyers XC and Flyers Enduro/Gravity riders, ages 10–18, plus college racers',

  plannedRiders: 35,
  plannedAdults: 15,
  /** Flat price for riders and adults alike. No deposit (Randall, Nov 28, 2026). */
  pricePerPerson: 185,

  // Camp Zeffy form (Randall, Nov 28, 2026). Families can also pay for camp during their
  // Flyers XC or Flyers Enduro/Gravity registration.
  registrationUrl: 'https://www.zeffy.com/en-US/ticketing/annual-flyers-camp',
  // Last day to sign up (Utah time). The home page camp banner shows through this day, then
  // hides on its own. Randall (Dec 30, 2026): families can still sign up at the Jan 2 kickoff meeting.
  registrationClosesDate: '2027-01-02',

  budget: {
    fixedCosts: [
      { label: 'Condo for 3 nights (taxes and cleaning included)', amount: 4000 },
      { label: 'Raffle prizes and awards', amount: 200 },
      { label: 'Movie and game night snacks', amount: 150 },
      { label: 'Supplies: paper goods, kitchen basics, first-aid restock', amount: 250 },
    ],
    foodPerPerson: 75,
    bufferRate: 0.1,
  } satisfies CampBudget,
};

export const winterCampHeadcount = winterCamp.plannedRiders + winterCamp.plannedAdults;
