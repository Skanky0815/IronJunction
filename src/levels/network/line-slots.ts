const HOUR = 3600;

export const LINE_SLOTS = {
  passenger: { interval: 1800, first: 8.25 * HOUR },
  express: { startDelay: 300, interval: 9 * HOUR, first: 9.25 * HOUR },
  rapid: { startDelay: 300, interval: 2 * HOUR, first: 9.75 * HOUR },
  goods: { interval: 2 * HOUR, first: 8.75 * HOUR },
  special: {
    interval: 2 * HOUR,
    first: null,
    variable: { lead: 900, spread: 0.5, seed: 'sonderzug', restart: 9 * HOUR },
  },
} as const;

export const crossingServices = [
  { at: 10.25 * HOUR, number: 1901 },
  { at: 16.25 * HOUR, number: 1903 },
];
