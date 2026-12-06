import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { brakeCabInterior } from './brake-cab-interior';

export type BrakeCabStyle = 'closed' | 'shelter';
type Shelter = { wagon: string; origin: Vec3; length: number };

export function brakeShelter(spec: Shelter): Part[] {
  const { wagon, origin, length } = spec;
  const part = (id: string, shapes: Part['shapes']): Part => ({
    id: `${wagon}:brake-shelter-${id}`,
    parent: wagon,
    origin,
    shapes,
  });
  const interior = brakeCabInterior(
    `${wagon}:brake-shelter-interior`,
    wagon,
    point(origin.x + 0.4, origin.y, origin.z),
    0,
    point(0.32, 0, 0.98),
  );
  return [
    part('walls', shelterWalls(length)),
    part('roof', shelterRoof(length)),
    part('fittings', shelterFittings()),
    { ...interior, shapes: [] },
  ];
}

function shelterWalls(length: number) {
  const board = (x: number, y: number, dx: number, dy: number) =>
    box(x, y, 0.03, dx, dy, 1.91, 0x80503b, 'wagonCabWood');
  return [
    board(0, 0.58, length, 0.065),
    ...[0, length - 0.055].map((x) => board(x, -0.62, 0.055, 1.2)),
    ...[0.07, 0.9, 1.88].flatMap((z) => [
      box(-0.006, -0.63, z, 0.065, 1.28, 0.045, 0x65402f, 'wagonCabWood'),
      box(
        length - 0.055,
        -0.63,
        z,
        0.065,
        1.28,
        0.045,
        0x65402f,
        'wagonCabWood',
      ),
      box(0.04, 0.63, z, length - 0.08, 0.035, 0.045, 0x65402f, 'wagonCabWood'),
    ]),
    ...[0.05, length - 0.09].map((x) =>
      box(x, -0.64, 0.03, 0.04, 0.04, 1.93, 0x65402f, 'wagonCabWood'),
    ),
  ];
}

function shelterRoof(length: number) {
  const height = (y: number) => 1.97 + 0.1 * (1 - (y / 0.72) ** 2);
  return Array.from({ length: 8 }, (_, i) => {
    const a = -0.72 + i * 0.18,
      b = a + 0.18;
    return surface(
      [
        point(-0.07, a, height(a)),
        point(length + 0.07, a, height(a)),
        point(length + 0.07, b, height(b)),
        point(-0.07, b, height(b)),
      ],
      0x4b5148,
      'wagonRoof',
    );
  });
}

function shelterFittings() {
  return [
    box(0.14, 0.32, 0.46, 0.47, 0.25, 0.055, 0x786447, 'wagonInteriorWood'),
    ...[0.18, 0.55].map((x) => box(x, 0.48, 0.04, 0.035, 0.04, 0.42, 0x41483d)),
    tube(point(0.72, 0, 0.02), point(0.72, 0, 0.98), 0.024, 0x454c41),
    tube(point(0.72, -0.18, 0.98), point(0.72, 0.18, 0.98), 0.022, 0x535b4e),
    tube(
      point(0.72, 0.18, 0.98),
      point(0.72, 0.18, 1.09),
      0.029,
      0x786447,
      'timber',
    ),
    box(0.61, -0.11, 0.02, 0.22, 0.22, 0.1, 0x41483d),
  ];
}
