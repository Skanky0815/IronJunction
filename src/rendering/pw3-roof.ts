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
function barrel(start: number, end: number, z: number, rise: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = -1.5 + (i * 3) / 16,
      b = a + 3 / 16;
    return surface(
      [
        point(start, a, height(a, z, rise)),
        point(end, a, height(a, z, rise)),
        point(end, b, height(b, z, rise)),
        point(start, b, height(b, z, rise)),
      ],
      PW3.roof,
      'pw3Roof',
    );
  });
}
const height = (y: number, z: number, rise: number) =>
  z + rise * (1 - (y / 1.5) ** 2);
function gable(x: number, z: number, rise: number, end: number) {
  const points = [
    point(x, -1.5, z),
    point(x, 1.5, z),
    ...Array.from({ length: 15 }, (_, i) => {
      const y = 1.5 - ((i + 1) * 3) / 16;
      return point(x, y, height(y, z, rise));
    }),
  ];
  return surface(end > 0 ? points : points.reverse(), PW3.paint, 'coachPaint');
}
function raisedBulkhead() {
  const panes = [-0.82, -0.22, 0.38];
  return [
    ...endWallWithOpening(
      {
        at: PW3.cabEnd - 0.04,
        depth: 0.08,
        from: -1.4,
        to: 1.4,
        bottom: 3.35,
        top: 4,
        color: PW3.paint,
        material: 'coachPaint',
      },
      panes.map((y) => ({ from: y, to: y + 0.44, bottom: 3.67, top: 3.97 })),
    ),
    ...panes.flatMap((y) => [
      glazed(box(PW3.cabEnd + 0.045, y, 3.67, 0.025, 0.44, 0.3, WAGON_GLASS)),
      ...[y - 0.025, y + 0.44].map((at) =>
        box(PW3.cabEnd + 0.06, at, 3.64, 0.025, 0.025, 0.36, PW3.trim),
      ),
    ]),
  ];
}
function vent(x: number, z: number) {
  return [
    tube(point(x, 0, z), point(x, 0, z + 0.16), 0.045, PW3.iron),
    tube(point(x, 0, z + 0.12), point(x, 0, z + 0.18), 0.09, PW3.iron),
  ];
}
