import { point } from './modular/assembly';
import type { Part } from './modular/assembly';

export const COACH = {
  length: 12,
  halfBody: 5.25,
  halfWidth: 1.4,
  floor: 1.3,
  sillHeight: 0.03,
  eaves: 3.36,
};
export const COACH_DOOR_BOTTOM = COACH.floor + COACH.sillHeight;
export const COACH_CAB = {
  start: 4.44,
  end: 5.26,
  halfWidth: 0.61,
  floor: 2.13,
  doorStart: 4.6,
  doorEnd: 5.1,
};
export const COACH_LIVERIES = {
  mffec3: {
    label: 'M.F.F.E. · C3 · III. Klasse',
    color: 0x976456,
    classes: Array<string>(6).fill('3'),
  },
  c3: {
    label: 'C3 · III. Klasse · braun',
    color: 0xc49b76,
    classes: ['3', '3', '3', '3', '3'],
  },
  b3: {
    label: 'B3 · II. Klasse · grün',
    color: 0x788b68,
    classes: ['2', '2', '2', '2', '2'],
  },
  d3: {
    label: 'D3 · IV. Klasse · grau',
    color: 0xeff0e7,
    classes: ['4', '4', '4', '4', '4'],
  },
  ab3: {
    label: 'AB3 · I./II. Klasse · grün mit Zierlinien',
    color: 0x718460,
    classes: ['1', '2', '2', '2', '2'],
  },
  bc3: {
    label: 'BC3 · II./III. Klasse · grün/braun',
    color: 0xc49b76,
    classes: ['2', '2', '3', '3', '3'],
  },
};
export type CoachLivery = keyof typeof COACH_LIVERIES;
export const coachDoorX = (i: number) => -4.46 + i * 1.85;
export const coachColor = (variant: CoachLivery, i: number) =>
  variant === 'bc3' && i < 2
    ? COACH_LIVERIES.b3.color
    : COACH_LIVERIES[variant].color;
export const coachPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: `coach:${id}`, parent: 'coach', origin, shapes });
