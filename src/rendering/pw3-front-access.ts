import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW3, pw3Part } from './pw3-spec';

export function pw3FrontAccess() {
  const x = -PW3.end;
  return pw3Part('front-access', [
    box(x - 0.35, -0.72, 2.23, 0.37, 1.44, 0.06, 0x3b4138, 'iron'),
    ...[-0.52, 0.52].map((y) =>
      tube(point(x, y, 1.94), point(x - 0.3, y, 2.23), 0.024, PW3.iron),
    ),
    ...[1.13, 1.58].flatMap((z) => [
      box(x - 0.29, 0.64, z, 0.3, 0.44, 0.05, 0x303632),
      tube(point(x, 0.85, z - 0.18), point(x - 0.26, 0.85, z), 0.022, PW3.iron),
    ]),
  ]);
}
