import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { buildingDoor, buildingWindow } from './building-openings';
import { buildingStoneSteps, buildingWallRing } from './building-masonry';

const iron = 0x425349;
const stone = 0xa39a84;
const steel = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
) => box(x, y, z, w, d, h, iron, 'platformIron');

export function bridgeBox(cabin: Part[]): Part[] {
  return [
    bridgeBase(),
    ...tower(),
    {
      id: 'signal-box:trestle',
      parent: 'signal-box',
      origin: point(-12.5, 0),
      shapes: trestle(),
    },
    {
      id: 'signal-box:span',
      parent: 'signal-box',
      origin: point(),
      shapes: span(),
    },
    ...cabin.map((p) => ({
      ...p,
      origin: point(p.origin.x, p.origin.y, p.origin.z + 5.25),
    })),
  ];
}

function tower(): Part[] {
  return [
    {
      id: 'signal-box:tower',
      parent: 'signal-box',
      origin: point(12.1, 0),
      shapes: [
        box(-1.82, -2.42, 0, 3.64, 4.84, 0.4, stone, 'platformStone'),
        ...buildingWallRing(3.4, 4.6, 0.4, 6.45, 0xa26b50, 'hutBrick'),
        ...[3.32, 6.65].map((z) =>
          box(-1.77, -2.37, z, 3.54, 4.74, 0.16, stone, 'platformStone'),
        ),
      ],
    },
    entrance(),
    ...drains(),
    ...[-1, 1].map((side) => ({
      id: 'signal-box:opening:stair-' + side,
      parent: 'signal-box:tower',
      origin: point(0, side * 2.31),
      yaw: side > 0 ? 0 : Math.PI,
      shapes: [1.18, 4.26].flatMap((z) =>
        buildingWindow(1.22, 1.48, z, 'litGlass'),
      ),
    })),
  ];
}

function trestle() {
  return [
    ...[-1, 1].flatMap((s) => [
      box(-0.8, s * 1.95 - 0.68, 0, 1.6, 1.36, 0.52, stone, 'platformStone'),
      steel(-0.52, s * 1.95 - 0.45, 0.52, 1.04, 0.9, 0.18),
      steel(-0.29, s * 1.95 - 0.24, 0.7, 0.58, 0.48, 6.15),
      steel(-0.65, s * 1.95 - 0.38, 6.55, 1.3, 0.76, 0.3),
      ...[0.78, 3.68].map((z) =>
        tube(
          point(s * 0.09, s * 1.95, z),
          point(s * 0.09, -s * 1.95, z + 2.86),
          0.085,
          iron,
          'platformIron',
        ),
      ),
      tube(
        point(0.2, s * 1.95, 5.1),
        point(2.4, s * 1.95, 6.87),
        0.14,
        iron,
        'platformIron',
      ),
    ]),
    steel(-0.22, -2, 3.57, 0.44, 4, 0.2),
    steel(-0.5, -2.28, 6.6, 1, 4.56, 0.25),
  ];
}

function span() {
  return [
    steel(-14, -2.45, 8.04, 28, 4.9, 0.18),
    ...[-1, 1].flatMap((s) => [
      steel(-13.95, s * 2.13 - 0.075, 6.85, 27.9, 0.15, 1.22),
      ...[6.85, 7.99].map((z) => steel(-14, s * 2.13 - 0.2, z, 28, 0.4, 0.1)),
      ...Array.from({ length: 21 }, (_, i) =>
        steel(-13.84 + i * 1.38, s * 2.13 - 0.14, 6.94, 0.08, 0.28, 1.05),
      ),
    ]),
    ...Array.from({ length: 12 }, (_, i) =>
      steel(-12.6 + i * 2.05, -2.06, 7.26, 0.18, 4.12, 0.78),
    ),
  ];
}

function bridgeBase(): Part {
  return {
    id: 'signal-box',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(12.1, 0),
      lowerDoor: point(13.9, 0, 0.4),
      wireOutlet: point(12.1, -2.36, 0.18),
      selection: point(0, 0, 8.25),
    },
  };
}

function entrance(): Part {
  return {
    id: 'signal-box:opening:entrance',
    parent: 'signal-box:tower',
    origin: point(1.71, 0),
    yaw: -Math.PI / 2,
    shapes: [
      ...buildingDoor(),
      ...buildingStoneSteps(1.4, 0.4, 0.84),
      ...buildingWindow(1.15, 1.64, 4.05, 'litGlass'),
    ],
  };
}

function drains(): Part[] {
  return [-1, 1].map((side) => ({
    id: 'signal-box:downpipe-' + side,
    parent: 'signal-box',
    origin: point(),
    shapes: [
      tube(
        point(13.95, side * 2.57, 5.4),
        point(13.95, side * 2.57, 0.12),
        0.035,
        0x68746c,
        'platformIron',
      ),
    ],
  }));
}
