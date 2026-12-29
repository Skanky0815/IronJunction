import { cityLayouts } from '../t11-layout';
import { point as at, type Vec3 } from '../modular/assembly';
import type { SteamPoints } from './steam-points';
function citySteam(
  key: 't6' | 't52' | 't51' | 't91' | 't92',
  cylinder: Vec3,
  valve = at(-1.35, 0, 3.4),
): SteamPoints {
  const { chimney, height, radius } = cityLayouts[key];
  return {
    part: 'body',
    shift: 0,
    chimney: at(chimney, 0, height),
    cylinder,
    valve,
    radius,
  };
}
export const citySteamPoints = {
  [cityLayouts.t6.model]: citySteam(
    't6',
    at(2.81, 1.12, 0.94),
    at(-2.44, 0, 3.8),
  ),
  [cityLayouts.t52.model]: citySteam(
    't52',
    at(2.81, 1.12, 0.94),
    at(-1.78, 0, 3.35),
  ),
  [cityLayouts.t51.model]: citySteam(
    't51',
    at(2.41, 1.12, 0.94),
    at(-1.78, 0, 3.35),
  ),
  [cityLayouts.t91.model]: citySteam('t91', at(3.93, 1.12, 0.675)),
  [cityLayouts.t92.model]: citySteam('t92', at(2.45, 1.12, 0.675)),
};
