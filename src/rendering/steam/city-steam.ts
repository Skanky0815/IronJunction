import { T15_DROP, T7_CAB, T7_LOWER } from '../../shared/t11-geometry';
import { cityLayouts } from '../t11-layout';
import { point as at, type Vec3 } from '../modular/assembly';
import type { SteamPoints } from './steam-points';
type SteamKey =
  | 't4m'
  | 'sivt'
  | 'svt'
  | 'xiht'
  | 't43'
  | 't42'
  | 't41'
  | 't2'
  | 't1'
  | 't0'
  | 't20'
  | 't16el'
  | 't16'
  | 't15'
  | 't141'
  | 't14'
  | 't10'
  | 't8'
  | 't7'
  | 't6'
  | 't52'
  | 't51'
  | 't91'
  | 't92';
function citySteam(
  key: SteamKey,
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
const t51Steam = citySteam('t51', at(2.41, 1.12, 0.94), at(-1.78, 0, 3.35));
const t16Steam = citySteam('t16', at(4.66, 1.14, 0.47), at(-1.72, 0, 3.8));
const t14Steam = citySteam('t14', at(3.96, 1.12, 0.83), at(-1.91, 0, 4.08));
export const citySteamPoints = {
  [cityLayouts.t4m.model]: citySteam(
    't4m',
    at(2.06, 1.12, 0.575),
    at(-1.35, 0, 3.27),
  ),
  [cityLayouts.sivt.model]: citySteam(
    'sivt',
    at(2.42, 1.12, 0.47),
    at(-1.84, 0, 3.87),
  ),
  [cityLayouts.svt.model]: citySteam(
    'svt',
    at(3.1, 1.1, 0.35),
    at(-1.83, 0, 2.99),
  ),
  [cityLayouts.xiht.model]: citySteam(
    'xiht',
    at(4.32, 1.1, 0.42),
    at(-1.88, 0, 3.83),
  ),
  [cityLayouts.t43.model]: citySteam(
    't43',
    at(1.5, 1.11, 0.34),
    at(-1.16, 0, 3.14),
  ),
  [cityLayouts.t42.model]: citySteam(
    't42',
    at(3.23, 1.11, 0.34),
    at(-1.22, 0, 3.38),
  ),
  [cityLayouts.t41.model]: citySteam(
    't41',
    at(3.46, 1.11, 0.34),
    at(-0.96, 0, 3.04),
  ),
  [cityLayouts.t2.model]: citySteam(
    't2',
    at(2.84, 1.11, 0.34),
    at(-0.73, 0, 2.97),
  ),
  [cityLayouts.t1.model]: citySteam(
    't1',
    at(2.48, 1.11, 0.34),
    at(-0.16, 0, 2.72),
  ),
  [cityLayouts.t0.model]: citySteam(
    't0',
    at(0.8, 1.04, 0.36),
    at(0.68, 0, 2.74),
  ),
  [cityLayouts.t20.model]: citySteam(
    't20',
    at(4.88, 1.14, 0.47),
    at(-2.62, 0, 4.15),
  ),
  [cityLayouts.t16.model]: t16Steam,
  [cityLayouts.t16el.model]: citySteam(
    't16el',
    at(4.66, 1.14, 0.47),
    at(-2.19, 0, 3.93),
  ),
  [cityLayouts.t15.model]: citySteam(
    't15',
    at(4.09, 1.12, 0.6),
    at(-1.92, 0, 3.67 - T15_DROP),
  ),
  [cityLayouts.t141.model]: citySteam(
    't141',
    at(4.035, 1.12, 0.83),
    at(-1.835, 0, 4.08),
  ),
  [cityLayouts.t14.model]: t14Steam,
  [cityLayouts.t14el.model]: t14Steam,
  [cityLayouts.t10.model]: citySteam(
    't10',
    at(2.91, 1.12, 0.875),
    at(-1.85, 0, 3.89),
  ),
  [cityLayouts.t8.model]: citySteam(
    't8',
    at(2.84, 1.12, 0.675),
    at(-1.35, 0, 3.43),
  ),
  [cityLayouts.t7.model]: citySteam(
    't7',
    at(3.12, 1.14, 0.73),
    at(T7_CAB.front + 0.195, 0, 3.3 - T7_LOWER),
  ),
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
  [cityLayouts.t51.model]: t51Steam,
  [cityLayouts.t51o.model]: t51Steam,
  [cityLayouts.t91.model]: citySteam('t91', at(3.93, 1.12, 0.675)),
  [cityLayouts.t92.model]: citySteam('t92', at(2.45, 1.12, 0.675)),
};
