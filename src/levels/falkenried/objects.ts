import type { LevelObject, Yard } from '../objects';
import { INDUSTRY_AREAS } from '../industry-areas';
import { shedRamp } from '../loading';
import { GOODS_SHED_TRACK } from './goods-shed';
const saw = INDUSTRY_AREAS.find((a) => a.id === 'saw')!;
export const millSite = {
  x: saw.x + saw.w / 2,
  y: saw.y + saw.h / 2,
  angle: 0,
};
export const shedSite = {
  x: GOODS_SHED_TRACK.endX + 28,
  y: GOODS_SHED_TRACK.y - shedRamp.offset - 6,
  angle: 0,
};
export const engineSite = { x: 72.5, y: 367.25, angle: 0 };
export const towerSite = { x: 62, y: 395.5, angle: (200 * Math.PI) / 180 };
export const objects: LevelObject[] = [
  { kind: 'station', size: 'medium', site: { x: 569, y: 322.5 }, porch: true },
  { kind: 'engineShed', tracks: ['standby'], site: engineSite },
  { kind: 'waterTower', tracks: ['standby'], site: towerSite },
  {
    kind: 'sawmill',
    building: 'sawmillBuilding',
    tracks: ['saw'],
    site: millSite,
  },
  { kind: 'quarry', building: 'quarryBuilding', tracks: ['mine'] },
  {
    kind: 'goodsShed',
    building: 'goodsShedBuilding',
    tracks: ['goodsShed'],
    site: shedSite,
  },
  {
    kind: 'ramp',
    id: 'falkenried',
    track: 'freeRamp',
    slope: 'start',
    bunker: { track: 'townCoal', offset: 1.4, inset: 2, bays: 2 },
  },
];

export const DEPOT_APRON = [
  { x: 50, y: 355 },
  { x: 106, y: 355 },
  { x: 126, y: 372 },
  { x: 126, y: 402 },
  { x: 50, y: 402 },
];

export const yards: Yard[] = [
  {
    facility: 'coaling',
    crane: 'bw',
    apron: DEPOT_APRON,
    tracks: [
      'shed',
      'shedTwo',
      'shedLead',
      'standby',
      'coalLead',
      'smokebox',
      'coal',
      'dwwMid',
    ].map((edge) => ({ edge, maxX: 205 })),
  },
  {
    facility: 'quarry',
    building: 'quarryBuilding',
    tracks: [{ edge: 'mine', last: 130 }],
  },
  {
    facility: 'sawmill',
    building: 'sawmillBuilding',
    tracks: [{ edge: 'saw', last: 130 }, { edge: 'sawLogs' }],
  },
];
