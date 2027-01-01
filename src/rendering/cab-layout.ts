import type { Cab, Point } from '../shared/types';
import type { CabId } from '../shared/cab-profile';
import type { CabLook } from './world-view-types';
import { createT161Cab, createT161ElCab } from './t161-cab-drawing';
import { createT11Cab } from './t11-cab-drawing';
import { createDriverCab } from './t3-cab-drawing';

export type Project = (x: number, y: number, z: number) => Point;
export type Lever = 'direction' | 'throttle' | 'brake' | 'locoBrake' | 'drains';
export type Target = { kind: Lever; path: Point[]; radius: number };
type Wheel = {
  hub: Point;
  radius: number;
  handle: readonly [Point, Point];
  travel: number;
};
type Eye = {
  fov?: number;
  offset: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
};
export type CabLayout = {
  center: number;
  eyes: Record<'panel' | 'side' | NonNullable<CabLook['seat']>, Eye>;
  controls: (
    project: Project,
    cab: Cab,
  ) => { targets: Target[]; wheel?: Wheel };
};
export const cabModels = {
  [createDriverCab.id]: createDriverCab,
  [createT11Cab.id]: createT11Cab,
  [createT161Cab.id]: createT161Cab,
  [createT161ElCab.id]: createT161ElCab,
} satisfies Record<CabId, { layout: CabLayout }>;

export const cabLayouts = Object.fromEntries(
  Object.values(cabModels).map((model) => [model.id, model.layout]),
) as Record<CabId, CabLayout>;
