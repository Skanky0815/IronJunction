import { GRAVEL } from './bulk-surface';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
const quarryPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: `quarry:${id}`,
  parent: 'quarry',
  origin,
  shapes,
});
export function quarryLoading(): Part[] {
  return [
    quarryPart('loading:gallery', gallery()),
    ...[8, 12.5, 17].map((x, i) => ({
      ...quarryPart(`loading:bin:${i}`, bin(), point(x, 3)),
      anchors: { outlet: point(0, 3.5, 2.4), fill: point(0, 0, 5.6) },
    })),
  ];
}
function gallery() {
  return [
    box(2, -2.3, 5.2, 16.9, 0.16, 1.8, 0x89765a, 'sawmillBoard'),
    box(2, -0.5, 5.2, 16.9, 0.16, 1.8, 0x89765a, 'sawmillBoard'),
    surface(
      [
        point(1.8, -2.6, 7.02),
        point(19.2, -2.6, 7.02),
        point(19.2, -0.1, 7.02),
        point(1.8, -0.1, 7.02),
      ],
      0x55554a,
      'sawmillRoof',
    ),
    ...[5, 9.5, 14, 18.5].flatMap((x) =>
      [-2.2, -0.4].map((y) =>
        box(x, y, 0, 0.15, 0.15, 5.2, 0x514735, 'sawmillBeam'),
      ),
    ),
    ...[5, 9.5, 14].map((x) =>
      tube(
        point(x, -0.35, 0.3),
        point(x + 4.4, -0.35, 5),
        0.065,
        0x514735,
        'sawmillBeam',
      ),
    ),
  ];
}
function bin() {
  return [
    ...[-1, 1].flatMap((side) =>
      [-1.8, 1.8].map((y) =>
        box(side * 1.9 - 0.1, y, 0, 0.2, 0.2, 5.7, 0x514735, 'sawmillBeam'),
      ),
    ),
    box(-2, -1.8, 4, 4, 0.16, 1.8, 0x89765a, 'sawmillBoard'),
    ...[-1, 1].map((side) =>
      box(side * 1.92, -1.8, 4, 0.16, 3.8, 1.8, 0x89765a, 'sawmillBoard'),
    ),
    box(-2, 1.85, 4, 4, 0.16, 1.8, 0x89765a, 'sawmillBoard'),
    ...hopper(),
    ...chute(),
    surface(
      [
        point(-1.7, -1.5, 5.3),
        point(1.7, -1.5, 5.3),
        point(1.7, 1.5, 5.3),
        point(-1.7, 1.5, 5.3),
      ],
      GRAVEL.color,
      GRAVEL.material,
    ),
  ];
}
function hopper() {
  return [-1, 1].flatMap((side) => [
    surface(
      [
        point(side * 1.9, -1.7, 4),
        point(side * 1.9, 1.9, 4),
        point(side * 0.38, 1.9, 2.7),
        point(side * 0.38, 0.8, 2.7),
      ],
      0x6b6150,
      'sawmillBoard',
    ),
    tube(
      point(side * 1.9, 2, 0.2),
      point(-side * 1.9, 2, 4),
      0.065,
      0x514735,
      'sawmillBeam',
    ),
  ]);
}
function chute() {
  return [
    surface(
      [
        point(-0.4, 1.85, 2.8),
        point(0.4, 1.85, 2.8),
        point(0.4, 3.5, 2.4),
        point(-0.4, 3.5, 2.4),
      ],
      0x524d42,
      'iron',
    ),
    ...[-1, 1].map((side) =>
      surface(
        [
          point(side * 0.4, 1.85, 2.8),
          point(side * 0.4, 3.5, 2.4),
          point(side * 0.4, 3.5, 2.65),
          point(side * 0.4, 1.85, 3.05),
        ],
        0x625746,
        'sawmillBeam',
      ),
    ),
  ];
}
