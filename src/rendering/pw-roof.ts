import { surface, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW, pwPart } from './pw-spec';

const height = (y: number, z: number, rise: number) =>
  z + rise * (1 - (y / 1.46) ** 2);
export function pwRoofs() {
  return [
    pwPart('main-roof', barrel(PW.cabEnd, PW.end + 0.12, PW.eaves, 0.28)),
    pwPart('cab-roof', [
      ...barrel(-PW.end - 0.12, -PW.taperStart, PW.cabEaves, 0.32),
      ...barrel(-PW.taperStart, PW.cabEnd + 0.08, PW.cabEaves, 0.32),
    ]),
    pwPart('roof-gables', [
      gable(-PW.end - 0.02, PW.cabEaves, 0.32, -1),
      gable(PW.cabEnd + 0.02, PW.cabEaves, 0.32, 1),
      gable(PW.end + 0.02, PW.eaves, 0.28, 1),
    ]),
    pwPart(
      'ventilators',
      [-3.1, -1.6, 0.7, 2.8].flatMap((x) => {
        const z = x < PW.cabEnd ? 4.12 : 3.53;
        return [
          tube(point(x, 0, z), point(x, 0, z + 0.2), 0.055, PW.iron),
          tube(point(x, 0, z + 0.15), point(x, 0, z + 0.22), 0.09, PW.roof),
        ];
      }),
    ),
  ];
}
function barrel(start: number, end: number, z: number, rise: number) {
  return Array.from({ length: 20 }, (_, i) => {
    const a = -1.46 + (i * 2.92) / 20,
      b = a + 2.92 / 20;
    return surface(
      [
        point(start, a, height(a, z, rise)),
        point(end, a, height(a, z, rise)),
        point(end, b, height(b, z, rise)),
        point(start, b, height(b, z, rise)),
      ],
      PW.roof,
      'pw3Roof',
    );
  });
}
function gable(x: number, z: number, rise: number, end: number) {
  const points = [
    point(x, -1.46, z),
    point(x, 1.46, z),
    ...Array.from({ length: 19 }, (_, i) => {
      const y = 1.46 - ((i + 1) * 2.92) / 20;
      return point(x, y, height(y, z, rise));
    }),
  ];
  return surface(end > 0 ? points : points.reverse(), PW.paint, 'coachPaint');
}
