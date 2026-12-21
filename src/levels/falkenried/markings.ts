import type { TrackMark } from '../markings';
const tracks: TrackMark[] = [
  { id: 'g4', text: 'Gl5 · Übergabe III', x: 660, y: 326, group: 'harp' },
  { id: 'g3', text: 'Gl4 · Übergabe II', x: 660, y: 334.5, group: 'harp' },
  { id: 'g2', text: 'Gl3 · Übergabe I', x: 660, y: 339.5, group: 'harp' },
  { id: 'g1', text: 'Gl2 · Durchfahrt', x: 660, y: 356, group: 'harp' },
  { id: 'g0', text: 'Gl1 · Bahnsteig', x: 660, y: 364, group: 'harp' },
  { id: 'bwLead', text: 'Bw · Zufahrt', x: 300, y: 362, group: 'depot' },
  {
    id: 'standby',
    text: 'Bw · Abstellgleis',
    x: 95,
    y: 359,
    group: 'bw',
  },
  {
    id: 'shed',
    text: 'Bw · Lokschuppen / Versorgung',
    x: 160,
    y: 371,
    group: 'bw',
  },
  {
    id: 'coal',
    text: 'Bw · Kohle-Nachfüllgleis',
    x: 95,
    y: 385,
    group: 'bw',
  },
  {
    id: 'slagPit',
    edge: 'smokebox',
    text: 'Bw · Gl 4 · Schlackengrube',
    x: 118,
    y: 389,
    group: 'bw',
  },
  {
    id: 'smokebox',
    text: 'Bw · Gl 4 · Rauchkammerplatz Süd',
    x: 93,
    y: 395,
    group: 'bw',
  },
];

export const markings = { tracks, openEnds: ['smokebox'] };
