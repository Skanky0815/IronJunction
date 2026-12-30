import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export const T3_PUMP = { x: 0.33, y: 0.92, bottom: 1.39, top: 2.27 };

export function t3AirPump(side: 1 | -1 = 1) {
  const { x, bottom, top } = T3_PUMP;
  const y = side * T3_PUMP.y;
  const pump = t3Part('air-pump', [
    tube(point(x, y, bottom), point(x, y, top), 0.16, T3.black),
    tube(point(x, y, top), point(x, y, top + 0.05), 0.18, T3.black),
    tube(
      point(x, y, top - 0.1),
      point(x + 0.4, side * 0.54, top - 0.1),
      0.025,
      T3.black,
    ),
  ]);
  return side === 1
    ? pump
    : { ...pump, id: 't3:air-pump:fireman', base: pump.id };
}
