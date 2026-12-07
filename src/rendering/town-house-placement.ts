import { townKey, townOptions } from './town-house-layout';
import { townRandomKey } from './town-house-random';
import type { TownHouseSite } from './world-view-town-houses';

export function townSite(
  x: number,
  y: number,
  angle: number,
  form: 'row' | 'corner',
  seed: number,
  sign?: string,
): TownHouseSite {
  const options = townOptions(townRandomKey(form, seed));
  return {
    x,
    y,
    angle,
    sign,
    key: townKey({
      ...options,
      use: sign ? 'shop' : 'home',
      ...(form === 'corner' && sign
        ? ({ tower: 'curved', palette: 'ivory', decor: 'ornate' } as const)
        : {}),
    }),
  };
}
