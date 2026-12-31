import { t3Entries, t3Radius } from '../../shared/t3-regional';
import { T3_CHIMNEY_OUTLET, T3_GEOMETRY } from '../../shared/t3-geometry';
import type { SteamPoints } from './steam-points';
import { point as at } from '../modular/assembly';
export const t3Steam = t3Entries<SteamPoints>((key) => ({
  part: 'body',
  shift: T3_GEOMETRY.center,
  chimney: T3_CHIMNEY_OUTLET,
  cylinder: at(2.45, 1.09, 0.42),
  valve: at(-1.15, 0, 3.22),
  radius: t3Radius(key),
}));
