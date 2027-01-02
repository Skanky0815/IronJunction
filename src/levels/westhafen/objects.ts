import { eastBridge, hall, terminal } from './structures';
import { forecourt } from './square';
import type { LevelObject, StructureInput, Origin } from '../objects';
import { HALL_AXIS } from './layout';
import { COAL_PIVOTS, YARD_ORIGIN } from './stock-displays';
export const hallPoint = { x: 81, y: 20.5 };
export const apronTop = 0.038;
const quayLevel = 0.46;
function building(
  variant: StructureInput,
  x: number,
  y: number,
  z: number | 'apron',
  angle = 0,
  origin: Origin = 'world',
  scenery = false,
): Extract<LevelObject, { kind: 'structure' }> {
  return {
    kind: 'structure',
    ...(typeof variant === 'string' ? { variant } : variant),
    site: { origin, x, y, z, angle },
    scenery,
  };
}
const north = (variant: StructureInput, x: number, y: number) =>
  building(variant, x, y, quayLevel, 0, 'northQuay');
const coal = (variant: StructureInput, x: number) => ({
  ...building(variant, x, 0, apronTop, 0, { node: 'k2e' }),
  stockDisplay: 'coalYard',
});
export const objects: LevelObject[] = [
  {
    kind: 'roundhouse',
    apron: [
      [-69, -10],
      [-66, -23],
      [-60, -31],
      [-49, -32],
      [-22, -19],
      [-6, -15],
      [85, -15],
      [130, -12],
      [174, -7],
      [202, -5],
      [202, 5],
      [162, 8],
      [110, 14],
      [87, 19.5],
      [65, 26.5],
      [46, 31.5],
      [17, 37.5],
      [7, 40],
      [-49, 58],
      [-55, 57],
      [-61, 54],
      [-67, 47],
      [-62, 37],
      [-65, 24],
      [-69, 10],
    ].map(([x, y]) => ({ x, y })),
  },
  building('depotOffice', 1.75, 24, 0.02, Math.PI, { node: 'bwe' }),
  building('depotAnnex', -13, 25.2, 0.02, Math.PI * 1.15, { node: 'bwe' }),
  {
    kind: 'waterTower',
    site: {
      origin: { node: 'bwe' },
      x: 15.5,
      y: 24,
      z: 0.02,
      angle: Math.PI * 0.75,
    },
  },
  building('washing', -36, 0, 6, 0, { node: 'r2e' }),
  building('washHouse', 5.25, 0, 6, Math.PI / 2, { node: 'r2e' }),
  building('concourse', -7, 20.5, 6),
  building(
    { variant: 'throughHall', design: hall },
    hall.length / 2 - 12.6,
    HALL_AXIS,
    6,
  ),
  building({ variant: 'footbridge', design: eastBridge }, 222, 0, 6, Math.PI),
  building({ variant: 'stairs', design: hall }, 0, HALL_AXIS, 6),
  building({ variant: 'hall', design: terminal }, hallPoint.x, hallPoint.y, 6),
  building('post', -38, 28, 6.055, Math.PI),
  building('parcelDock', -60, 26, 6.055, Math.PI),
  building({ variant: 'square', design: forecourt }, 0, 0, 6, 0, 'world', true),
  building('market', -87, -35, 6.063, 0, 'world', true),
  building('kiosk', -35, -23.5, 6.055, Math.PI, 'world', true),
  building('fountain', -15, -36, 6.055, 0, 'world', true),
  building('reception', -15, -15, 6),
  building('shelter', 555, 75.8, apronTop, Math.PI),
  building('warehouse', 578, 106, apronTop),
  building('shelter', 641, 108, apronTop),
  building('row', -184, -59, 0, Math.PI, 'quayEnd'),
  building('gallery', -173, -28.5, 0, 0, 'quayEnd'),
  ...COAL_PIVOTS.map((x) => coal('coalFrame', x)),
  coal('conveyor', COAL_PIVOTS[2]),
  north('mill', 50, 18),
  north('loft', 23, 18),
  north('loft', 77, 18),
  north('warehouse', 173, 19),
  north('shelter', 122, 16),
  ...[190, 256, 308, 388, 440].map((x) =>
    building('warehouse', x, 105, 'apron'),
  ),
  building('gallery', 340, YARD_ORIGIN.y + 0.25, 0, Math.PI),
];
