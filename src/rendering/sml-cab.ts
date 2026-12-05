import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { smlPart, SML_CAB_START } from './sml-spec';

export function smlCab() {
  return [
    smlPart('brake-platform', [
      box(
        SML_CAB_START - 0.03,
        -0.84,
        1.23,
        1.13,
        1.68,
        0.07,
        0x776a51,
        'timber',
      ),
    ]),
    smlPart('brake-cab', walls(), point(SML_CAB_START)),
    smlPart('brake-roof', roof(), point(SML_CAB_START)),
    ...[-1, 1].map((side) =>
      smlPart('brake-door:' + side, doorSide(side), point(SML_CAB_START + 0.2)),
    ),
    ...[-1, 1].map((side) =>
      smlPart('brake-access:' + side, access(side), point(SML_CAB_START + 0.2)),
    ),
    smlPart('hand-brake', handBrake(), point(SML_CAB_START + 0.2)),
  ];
}

function roof() {
  return [-1, 1].flatMap((side) => [
    ...Array.from({ length: 4 }, (_, x) =>
      Array.from({ length: 4 }, (_, y) => roofPanel(side, x, y)),
    ).flat(),
    tube(
      point(-0.06, side * 0.79, 3.1),
      point(1.18, side * 0.79, 3.1),
      0.016,
      0x41473e,
    ),
  ]);
}

function roofPanel(side: number, x: number, y: number) {
  const p = (dx: number, dy: number) =>
    point(
      -0.06 + (x + dx) * 0.31,
      side * (y + dy) * 0.1975,
      3.27 - (y + dy) * 0.0425,
    );
  const points = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)];
  return surface(side < 0 ? points.reverse() : points, 0x494e43, 'wagonRoof');
}

function walls() {
  return [
    ...[-1, 1].flatMap(sideInfill),
    ...[0, 1.03].flatMap((x) => [
      box(x, -0.66, 1.3, 0.07, 1.32, 1.8, 0x80503b, 'wagonCabWood'),
      surface(
        [point(x, -0.66, 3.1), point(x, 0.66, 3.1), point(x, 0, 3.245)],
        0x80503b,
        'wagonCabWood',
      ),
      surface(
        [
          point(x + 0.07, 0.66, 3.1),
          point(x + 0.07, -0.66, 3.1),
          point(x + 0.07, 0, 3.245),
        ],
        0x80503b,
        'wagonCabWood',
      ),
    ]),
  ];
}

function sideInfill(side: number) {
  return [0, 0.835].map((x) =>
    box(
      x,
      side * 0.68 - 0.035,
      1.3,
      0.265,
      0.07,
      1.8,
      0x80503b,
      'wagonCabWood',
    ),
  );
}

function doorSide(side: number) {
  const y = side * 0.68;
  return [
    box(0.04, y - 0.035, 1.32, 0.62, 0.07, 1.02, 0x392f28),
    ...doorPlanks(y),
    ...[0.065, 0.57].map((x) =>
      box(x, y - 0.055, 1.32, 0.065, 0.11, 1.75, 0x71442f, 'wagonCabWood'),
    ),
    ...[2.34, 2.98].map((z) =>
      box(0.065, y - 0.055, z, 0.57, 0.11, 0.08, 0x71442f, 'wagonCabWood'),
    ),
    box(0.13, y - 0.018, 2.42, 0.44, 0.036, 0.56, 0x9ca99e),
    ...doorHardware(side, y),
  ];
}

function access(side: number) {
  const y = side * 0.9;
  return [
    ...[0.52, 0.87, 1.22].map((z) =>
      box(0.08, y - 0.12, z, 0.53, 0.24, 0.045, 0x505749),
    ),
    ...[0.12, 0.56].map((x) =>
      tube(
        point(x, side * 0.78, 1.23),
        point(x, side * 1.0, 0.52),
        0.021,
        0x3e463b,
      ),
    ),
    ...[0.02, 0.68].map((x) =>
      tube(
        point(x, side * 0.77, 1.4),
        point(x, side * 0.77, 2.4),
        0.018,
        0x636857,
      ),
    ),
  ];
}

function handBrake() {
  return [
    tube(point(0.37, 0, 0.75), point(0.37, 0, 2.28), 0.028, 0x424a3d),
    box(0.24, -0.12, 1.3, 0.26, 0.24, 0.18, 0x3d4539),
    tube(point(0.37, 0, 2.28), point(0.37, 0.22, 2.28), 0.025, 0x606555),
    tube(
      point(0.37, 0.22, 2.28),
      point(0.37, 0.22, 2.4),
      0.032,
      0x77694e,
      'timber',
    ),
  ];
}

function doorPlanks(y: number) {
  return [
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        0.09 + i * 0.106,
        y - 0.044,
        1.35,
        0.102,
        0.088,
        0.99,
        0x83533c,
        'wagonCabWood',
      ),
    ),
  ];
}

function doorHardware(side: number, y: number) {
  return [
    ...[1.46, 2.18].map((z) =>
      box(0.075, y - 0.062, z, 0.16, 0.124, 0.035, 0x44483d),
    ),
    tube(
      point(0.52, y + side * 0.07, 2.08),
      point(0.52, y + side * 0.07, 2.2),
      0.018,
      0x777a66,
    ),
    box(0.065, y - 0.07, 1.3, 0.57, 0.14, 0.045, 0x505549),
  ];
}
