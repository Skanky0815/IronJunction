import type { IndustryId } from '../shared/types';

export const INDUSTRY_AREAS: {
  id: IndustryId;
  art: 'sawmill' | 'quarry';
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
}[] = [
  {
    id: 'saw',
    art: 'sawmill',
    x: 1536.5,
    y: 155.5,
    w: 42,
    h: 16,
    color: 0x8a8271,
  },
  { id: 'mine', art: 'quarry', x: 1662, y: 515, w: 40, h: 17, color: 0x7a8178 },
];

export const NEIGHBOUR_LABELS: { id: IndustryId; x: number; y: number }[] = [
  { id: 'westhafen', x: -730, y: 327 },
  { id: 'lindenau', x: 2480, y: 327 },
];
