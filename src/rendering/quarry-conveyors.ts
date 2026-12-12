import { GRAVEL } from './bulk-surface';
import { OVERHEAD_BIN_X } from './quarry-overhead-model';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { quarryConveyor } from './quarry-conveyor-model';
import { box, surface } from './platform-primitives';
export function quarryConveyorParts(): Part[] {
  return [
    rawConveyor(),
    liftConveyor(),
    distributor(),
    {
      id: 'quarry:plant:raw-hopper',
      parent: 'quarry',
      origin: point(-25, -8),
      shapes: rawHopper(),
      anchors: { fill: point(0, 0, 2.2), outlet: point(0, 0, 1.05) },
    },
    {
      id: 'quarry:plant:distributor-chutes',
      parent: 'quarry',
      origin: point(),
      shapes: chutes(),
    },
  ];
}
function rawHopper() {
  const top = [
    point(-1.6, -1.3, 2.2),
    point(1.6, -1.3, 2.2),
    point(1.6, 1.3, 2.2),
    point(-1.6, 1.3, 2.2),
  ];
  const bottom = [
    point(-0.4, -0.35, 0.85),
    point(0.4, -0.35, 0.85),
    point(0.4, 0.35, 0.85),
    point(-0.4, 0.35, 0.85),
  ];
  return [
    ...top.map((p, i) =>
      surface(
        [p, top[(i + 1) % 4], bottom[(i + 1) % 4], bottom[i]],
        0x625746,
        'sawmillBoard',
      ),
    ),
    ...rawHopperDetails(),
  ];
}
function chutes() {
  return OVERHEAD_BIN_X.map((x) =>
    box(x - 0.3, -0.3, 9.7, 0.6, 0.6, 0.9, 0x625746, 'iron'),
  );
}

function rawHopperDetails() {
  return [
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((y) =>
        box(
          x * 1.35 - 0.08,
          y * 1.05 - 0.08,
          0,
          0.16,
          0.16,
          2.2,
          0x514735,
          'sawmillBeam',
        ),
      ),
    ),
    ...hopperPlinths(),
    surface(
      [
        point(-1.4, -1.1, 1.9),
        point(1.4, -1.1, 1.9),
        point(1.4, 1.1, 1.9),
        point(-1.4, 1.1, 1.9),
      ],
      GRAVEL.color,
      GRAVEL.material,
    ),
  ];
}

function hopperPlinths() {
  return [-1, 1].flatMap((x) =>
    [-1, 1].map((y) =>
      box(
        x * 1.35 - 0.2,
        y * 1.05 - 0.2,
        0,
        0.4,
        0.4,
        0.16,
        0xa16b50,
        'hutBrick',
      ),
    ),
  );
}

function distributor() {
  return quarryConveyor(
    'distributor',
    point(OVERHEAD_BIN_X[0], 0, 10.6),
    point(OVERHEAD_BIN_X[2], 0, 10.6),
    0.7,
    9.7,
  );
}

function rawConveyor() {
  return quarryConveyor(
    'raw',
    point(-25, -8, 1.05),
    point(-20.2, -12.86, 5.2),
    0.9,
    0,
    { visibleTo: point(-21.02, -12.03, 4.49) },
  );
}
function liftConveyor() {
  return quarryConveyor(
    'lift',
    point(-14, -13.7, 4.95),
    point(OVERHEAD_BIN_X[0], 0, 11.1),
    0.95,
    0,
    { visibleFrom: point(-12.98, -12.23, 5.61), legs: [0.2, 0.47, 0.74] },
  );
}
