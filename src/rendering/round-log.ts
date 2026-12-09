import { point } from './modular/assembly';
import { tube } from './platform-primitives';

export const LOG_BARK = 0x67543a;
export const LOG_CUT = 0xc0a575;
const CUT_SHARE = 0.88;

export function roundLog(
  from: number,
  to: number,
  y: number,
  z: number,
  radius: number,
  skew = 0,
) {
  const at = (x: number) =>
    point(x, y + (skew * (x - (from + to) / 2)) / (to - from), z);
  return [
    tube(at(from), at(to), radius, LOG_BARK, 'hutTimber'),
    ...[
      [from - 0.005, from - 0.02],
      [to + 0.005, to + 0.02],
    ].map(([a, b]) =>
      tube(at(a), at(b), radius * CUT_SHARE, LOG_CUT, 'platformWood'),
    ),
  ];
}

export const logRadius = (base: number, i: number) =>
  base * (0.94 + ((i * 7) % 5) * 0.03);

export const logJitter = (i: number, salt: number) =>
  (((i * 37 + salt * 17) % 11) / 10 - 0.5) * 2;
