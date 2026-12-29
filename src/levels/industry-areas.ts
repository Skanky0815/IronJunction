import type { IndustryId } from '../shared/types';

export const KLEINWALDE_AREAS = [
  { id: 'kwLogs', x: 285, y: 18.1, w: 15, h: 6 },
  { id: 'kwCoal', x: 302, y: 18, w: 11, h: 6 },
  { id: 'kwRamp', x: 314, y: 17.8, w: 36, h: 8 },
] as const;

export const INDUSTRY_AREAS: {
  id: IndustryId;
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
}[] = [
  {
    id: 'saw',
    x: 1536.5,
    y: 155.5,
    w: 42,
    h: 16,
    color: 0x8a8271,
  },
  { id: 'mine', x: 1662, y: 515, w: 40, h: 17, color: 0x7a8178 },
  { id: 'goodsShed', x: 610, y: 316, w: 20, h: 5, color: 0x8a6f4c },
  { id: 'freeRamp', x: 829, y: 318, w: 73, h: 7, color: 0x8a6f4c },
];

export const NEIGHBOUR_LABELS: { id: IndustryId; x: number; y: number }[] = [
  { id: 'westhafen', x: -730, y: 327 },
  { id: 'lindenau', x: 2480, y: 327 },
];
