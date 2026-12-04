import { signalWireAnchors } from './signal-wire-anchors';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { signalPart } from './semaphore-model';
import { box, tube, surface } from './platform-primitives';

export const DISTANT_CENTER = 4;
export const DISTANT_DISC_Y = 0.32;
export const DISTANT_RADIUS = 0.62;
export const DISTANT_LAMPS = [
  point(-0.35, 0.05, 2.35),
  point(0.35, 0.05, 3.25),
];

export function distantStructure(): Part[] {
  return [
    signalPart(
      'foundation',
      [
        box(-0.24, -0.22, 0, 0.48, 0.44, 0.14, 0x938e7d, 'stone'),
        box(-0.12, -0.13, 0.14, 0.24, 0.26, 0.1, 0x333a30),
      ],
      signalWireAnchors(),
    ),
    signalPart('distant-mast', mastShapes(), {
      pivot: point(0, DISTANT_DISC_Y, DISTANT_CENTER),
    }),
    signalPart('distant-board', boardShapes(), { center: point(0, 0.16, 0.9) }),
    signalPart('operating-rods', [
      tube(
        point(-0.08, -0.18, 0.62),
        point(-0.08, -0.18, 3.86),
        0.015,
        0x727968,
      ),
    ]),
    ...DISTANT_LAMPS.map(lantern),
  ];
}
function mastShapes(): Part['shapes'] {
  return [
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        -0.055,
        -0.06,
        0.24 + i * 0.76,
        0.11,
        0.12,
        0.76,
        i % 2 ? 0xa94436 : 0xf1eddf,
      ),
    ),
    ...discAxle(),
  ];
}
function discAxle(): Part['shapes'] {
  return [
    tube(
      point(-0.25, DISTANT_DISC_Y, DISTANT_CENTER),
      point(0.25, DISTANT_DISC_Y, DISTANT_CENTER),
      0.035,
      0x757c69,
    ),
    tube(
      point(0, -0.22, DISTANT_CENTER),
      point(0, DISTANT_DISC_Y, DISTANT_CENTER),
      0.03,
      0x757c69,
    ),
    box(-0.16, -0.08, 3.96, 0.32, 0.16, 0.06, 0x444d40),
  ];
}
function boardShapes(): Part['shapes'] {
  return [
    box(-0.33, 0.11, 0.4, 0.66, 0.045, 1, 0x30372e),
    box(-0.29, 0.157, 0.44, 0.58, 0.012, 0.92, 0xf8f5e9, 'stationPaint'),
    ...[-1, 1].map(boardCrossStripe),
  ];
}
function boardCrossStripe(side: number) {
  const dx = 0.017,
    dz = 0.01;
  return surface(
    [
      point(-side * 0.27 - dx, 0.173, 0.46 + side * dz),
      point(side * 0.27 - dx, 0.173, 1.34 + side * dz),
      point(side * 0.27 + dx, 0.173, 1.34 - side * dz),
      point(-side * 0.27 + dx, 0.173, 0.46 - side * dz),
    ],
    0x252b24,
    'stationPaint',
  );
}
export const distantGlassPivot = (lamp: Vec3) =>
  point(lamp.x - 0.12, lamp.y, lamp.z + 0.12);
function lantern(p: Vec3, i: number): Part {
  const pivot = distantGlassPivot(p);
  return signalPart(
    `distant-lantern-${i + 1}`,
    [
      tube(
        point(0, -0.18, p.z - 0.08),
        point(p.x, -0.18, p.z - 0.08),
        0.018,
        0x41493e,
      ),
      box(p.x - 0.07, -0.2, p.z - 0.09, 0.14, 0.22, 0.18, 0x2d342c),
      box(p.x - 0.09, -0.22, p.z + 0.09, 0.18, 0.25, 0.025, 0x4c5546),
      ...blenderBearing(pivot),
    ],
    { lens: p, blenderPivot: pivot },
  );
}
function blenderBearing(pivot: Vec3): Part['shapes'] {
  return [
    tube(
      point(0, -0.18, pivot.z),
      point(pivot.x, -0.18, pivot.z),
      0.018,
      0x59644f,
    ),
    box(pivot.x - 0.035, -0.21, pivot.z - 0.035, 0.07, 0.1, 0.07, 0x4a5542),
    tube(point(pivot.x, -0.2, pivot.z), pivot, 0.02, 0x92967f),
  ];
}
