import type { RegionalPlace } from '../definition';
type Place = Omit<RegionalPlace, 'economy'>;
export const PLACES = {
  grossstadt: {
    name: 'Großstadt',
    tracks: 6,
    dwell: 600,
    size: 'grossstadt',
    at: [110, 80],
  },
  eichenfeld: {
    name: 'Eichenfeld',
    tracks: 6,
    dwell: 480,
    size: 'dorf',
    at: [640, 80],
  },
  westhafen: {
    name: 'Westhafen',
    tracks: 3,
    dwell: 480,
    size: 'kreisstadt',
    at: [110, 330],
  },
  rosenburg: {
    name: 'Rosenburg',
    tracks: 6,
    dwell: 480,
    size: 'stadt',
    at: [640, 330],
  },
  oststadt: {
    name: 'Oststadt',
    tracks: 3,
    dwell: 480,
    size: 'kreisstadt',
    at: [960, 330],
  },
  falkenried: {
    name: 'Falkenried',
    tracks: 3,
    dwell: 480,
    size: 'stadt',
    at: [110, 640],
  },
  lindenau: {
    name: 'Lindenau',
    tracks: 3,
    dwell: 600,
    size: 'stadt',
    at: [640, 640],
  },
  kleinwalde: {
    name: 'Kleinwalde',
    tracks: 1,
    dwell: 600,
    size: 'dorf',
    at: [960, 640],
  },
} satisfies Record<string, Place>;
