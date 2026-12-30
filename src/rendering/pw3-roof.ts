import { surface, box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { endWallWithOpening, glazed, WAGON_GLASS } from './wagon-glass';
import { PW3, pw3Part } from './pw3-spec';

export function pw3Roofs() {
  return [
    pw3Part('main-roof', barrel(PW3.cabEnd, PW3.end + 0.12, PW3.eaves, 0.25)),
    pw3Part(
      'cab-roof',
      barrel(-PW3.end - 0.12, PW3.cabEnd + 0.08, PW3.cabEaves, 0.35),
    ),
    pw3Part('roof-ends', [
      gable(-PW3.end - 0.015, PW3.cabEaves, 0.35, -1),
      gable(PW3.cabEnd + 0.02, PW3.cabEaves, 0.35, 1),
      gable(PW3.end + 0.015, PW3.eaves, 0.25, 1),
    ]),
    pw3Part('raised-bulkhead', raisedBulkhead()),
    pw3Part(
      'ventilators',
      [-5, -3.4, 0.5, 3.8].flatMap((x) => vent(x, x < PW3.cabEnd ? 4.35 : 3.6)),
    ),
  ];
}
export function barrel(
  start: number,
  end: number,
  z: number,
  rise: number,
  half = 1.5,
  color = PW3.roof,
) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = -half + (i * half) / 8,
      b = a + half / 8;
    return surface(
      [
        point(start, a, height(a, z, rise, half)),
        point(end, a, height(a, z, rise, half)),
        point(end, b, height(b, z, rise, half)),
        point(start, b, height(b, z, rise, half)),
      ],
      color,
      'pw3Roof',
    );
  });
}
const height = (y: number, z: number, rise: number, half: number) =>
  z + rise * (1 - (y / half) ** 2);
export function gable(
  x: number,
  z: number,
  rise: number,
  end: number,
  half = 1.5,
  paint = PW3.paint,
) {
  const points = [
    point(x, -half, z),
    point(x, half, z),
    ...Array.from({ length: 15 }, (_, i) => {
      const y = half - ((i + 1) * half) / 8;
      return point(x, y, height(y, z, rise, half));
    }),
  ];
  return surface(end > 0 ? points : points.reverse(), paint, 'coachPaint');
}
export function raisedBulkhead(x = PW3.cabEnd, paint = PW3.paint, half = 1.4) {
  const panes = [-0.82, -0.22, 0.38];
  return [
    ...endWallWithOpening(
      {
        at: x - 0.04,
        depth: 0.08,
        from: -half,
        to: half,
        bottom: 3.35,
        top: 4,
        color: paint,
        material: 'coachPaint',
      },
      panes.map((y) => ({ from: y, to: y + 0.44, bottom: 3.67, top: 3.97 })),
    ),
    ...panes.flatMap((y) => [
      glazed(box(x + 0.045, y, 3.67, 0.025, 0.44, 0.3, WAGON_GLASS)),
      ...[y - 0.025, y + 0.44].map((at) =>
        box(x + 0.06, at, 3.64, 0.025, 0.025, 0.36, PW3.trim),
      ),
    ]),
  ];
}
export function vent(x: number, z: number) {
  return [
    tube(point(x, 0, z), point(x, 0, z + 0.16), 0.045, PW3.iron),
    tube(point(x, 0, z + 0.12), point(x, 0, z + 0.18), 0.09, PW3.iron),
  ];
}
