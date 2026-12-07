import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export const T3_PUMP = { x: 0.33, y: 0.92, bottom: 1.39, top: 2.27 };

export function t3AirPump() {
  const { x, y, bottom, top } = T3_PUMP;
  return t3Part('air-pump', [
    tube(point(x, y, bottom), point(x, y, top), 0.16, T3.black),
    tube(point(x, y, top), point(x, y, top + 0.05), 0.18, T3.black),
    tube(
      point(x, y, top - 0.1),
      point(x + 0.4, 0.54, top - 0.1),
      0.025,
      T3.black,
    ),
  ]);
}
