import { t161Layout } from './t161-cab-layout';
import type { Cab, Point } from '../shared/types';
import type { CabId } from '../shared/cab-profile';
import type { CabLook } from './world-view-types';
import { t11Layout } from './t11-cab-layout';
import { t3Layout } from './t3-cab-layout';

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
export const cabLayouts: Record<CabId, CabLayout> = {
  t3: t3Layout,
  t11: t11Layout,
  t161: t161Layout,
};
