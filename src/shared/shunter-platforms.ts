import { T3_GEOMETRY } from './t3-geometry';
import { G3_FRONT } from './g3-geometry';
import { S9_FRONT } from './s9-geometry';
export const SHUNTER_PLATFORMS = new Set([
  'g',
  'nm',
  'gml',
  'gmlcab',
  'omk',
  'ommk',
  'otmmk',
  'smlru',
  'smlpr',
  'smlprcab',
  'sml',
  'ssml',
  'hh',
  'hhcab',
  'pwg',
  'iic13',
  'pfw',
  'omku',
  'kr',
  'kessel',
  'fischwagen',
  'ab3',
  'b3',
  'bc3',
  'c3',
  'd3',
  'cc',
  'abc4',
  'ab4',
  'ab4u',
  'b4u',
  'bc4u',
  'c4u',
  'pw4u',
  'pw4',
  'pw3',
  'pw',
  'pwpost',
]);

export const FRONT_STEP = { reach: 0.32, y: 1.22, top: 0.6, grip: 0.13 };
export type LocoSlot = { x: number; y: number; z: number; beam: number };
export type LocoSlots = { front: LocoSlot; rear: LocoSlot };

function slots(front: number, rear = -front, center = 0): LocoSlots {
  const slot = (beam: number) => ({
    beam,
    x: center + beam + Math.sign(beam) * FRONT_STEP.reach,
    y: FRONT_STEP.y,
    z: FRONT_STEP.top,
  });
  return { front: slot(front), rear: slot(rear) };
}
export const SHUNTER_LOCO_SLOTS: Record<string, LocoSlots> = {
  'Preußische T 3': slots(
    T3_GEOMETRY.frameFront,
    T3_GEOMETRY.frameRear,
    T3_GEOMETRY.center,
  ),
  'Preußische T 16.1': slots(5.68),
  'Preußische T 11': slots(4.945),
  'Preußische G 8.1': slots(8.495),
  'Preußische P 8': slots(8.8925, -8.6425),
  'Preußische S 9': slots(S9_FRONT - 0.65),
  'Preußische G 3': slots(G3_FRONT - 0.65, -G3_FRONT + 0.62),
};
export const locoSlot = (model: string, end: 1 | -1) =>
  SHUNTER_LOCO_SLOTS[model]?.[end > 0 ? 'front' : 'rear'] ?? null;
