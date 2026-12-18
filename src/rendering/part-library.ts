import { coachGasTankShapes } from './compartment-coach-gas-tanks';
import type { Shape } from './asset-params';

export type LibraryPart = {
  label: string;
  asset: string;
  shapes: () => Shape[];
};
export const PART_LIBRARY: Record<string, LibraryPart> = {
  'compartment-coach:gas-tank': {
    label: 'Gasbehälter',
    asset: 'Abteilwagen',
    shapes: coachGasTankShapes,
  },
};
export const libraryShapes = (ref: string): Shape[] =>
  PART_LIBRARY[ref]?.shapes() ?? [];
