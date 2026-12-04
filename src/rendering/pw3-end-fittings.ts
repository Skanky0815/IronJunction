import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW3, pw3Part } from './pw3-spec';

export function pw3HighEndFittings() {
  const x = -PW3.end - 0.13;
  return pw3Part('high-end-fittings', [
    tube(point(x, -0.82, 3.28), point(x, 0.82, 3.28), 0.018, PW3.iron),
    ...[-1, 1].flatMap((side) => highEndSide(x, side)),
    ...[-1, 1].flatMap((side) => cornerHook(x, side)),
    box(x - 0.025, -0.045, 3.55, 0.05, 0.09, 0.29, PW3.iron),
    box(x - 0.065, -0.075, 3.57, 0.04, 0.15, 0.075, 0x555b4a),
  ]);
}
function highEndSide(x: number, side: number) {
  return [
    tube(
      point(x, side * 0.94, 3.16),
      point(x, side * 1.27, 2.48),
      0.021,
      PW3.iron,
    ),
    ...[point(x, side * 0.94, 3.16), point(x, side * 1.27, 2.48)].map((p) =>
      box(p.x + 0.02, p.y - 0.035, p.z - 0.035, 0.045, 0.07, 0.07, 0x4a5143),
    ),
    tube(
      point(x - 0.035, side * 1.32, 1.62),
      point(x - 0.035, side * 1.32, 2.24),
      0.019,
      PW3.iron,
    ),
    ...[1.62, 2.24].map((z) =>
      tube(
        point(x + 0.06, side * 1.22, z),
        point(x - 0.035, side * 1.32, z),
        0.019,
        PW3.iron,
      ),
    ),
  ];
}

function cornerHook(x: number, side: number) {
  return [
    tube(
      point(x + 0.06, side * 1.37, 3.97),
      point(x - 0.12, side * 1.37, 3.97),
      0.022,
      PW3.iron,
    ),
    tube(
      point(x - 0.12, side * 1.37, 3.97),
      point(x - 0.12, side * 1.37, 4.07),
      0.022,
      PW3.iron,
    ),
  ];
}

export function pw3LowEndFittings() {
  const x = -PW3.end - 0.13;
  const shapes = [
    tube(point(x, -0.82, 3.28), point(x, 0.82, 3.28), 0.018, PW3.iron),
    ...[-1, 1].flatMap((side) => highEndSide(x, side)),
  ];
  return {
    ...pw3Part(
      'low-end-fittings',
      shapes.map((s) =>
        s.kind === 'tube'
          ? {
              ...s,
              from: point(s.from.x, s.from.y, s.from.z - 0.25),
              to: point(s.to.x, s.to.y, s.to.z - 0.25),
            }
          : { ...s, from: point(s.from.x, s.from.y, s.from.z - 0.25) },
      ),
    ),
    yaw: Math.PI,
  };
}
