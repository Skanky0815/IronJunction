import { point } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import { box, tube, surface } from '../platform-primitives';
import {
  WIRE_CORNER,
  WIRE_HEIGHTS,
  WIRE_RADII,
  wireGuideStations,
} from './wire-transmission-model';

export function wireTransmissionParts(progress: number): Part[] {
  return [
    ...wireGuideStations().flatMap((station, i) =>
      guideParts(i, station, progress),
    ),
    ...wireCornerParts(progress, WIRE_CORNER),
    wireCornerCover(WIRE_CORNER),
    {
      id: 'wire-continuation-cover',
      origin: point(2.3, 5.1),
      shapes: continuationCover(),
    },
  ];
}

function guideParts(
  i: number,
  station: { point: ReturnType<typeof point>; yaw: number },
  progress: number,
): Part[] {
  const root = `wire-guide:${i}`;
  return [
    { id: root, origin: station.point, yaw: station.yaw, shapes: guideFrame() },
    ...WIRE_HEIGHTS.map((height, j): Part => ({
      id: `${root}:wheel:${j}`,
      parent: root,
      origin: point(0, j ? 0.05 : -0.05, height - 0.055),
      shapes: verticalPulley(((j ? -1 : 1) * progress * 0.5) / 0.055),
    })),
  ];
}

function guideFrame(): Part['shapes'] {
  return [
    box(
      -0.15,
      -0.19,
      -0.08,
      0.3,
      0.38,
      0.045,
      0x7d7868,
      'platformWeatheredWood',
    ),
    box(-0.11, -0.15, -0.035, 0.22, 0.3, 0.022, 0x474e41),
    ...[-1, 1].map((s) =>
      box(-0.025, s * 0.14 - 0.012, -0.02, 0.05, 0.024, 0.13, 0x68705f),
    ),
    tube(point(0, -0.16, 0.025), point(0, 0, 0.025), 0.009, 0xa39e88),
    tube(point(0, 0, 0.085), point(0, 0.16, 0.085), 0.009, 0xa39e88),
  ];
}

export function verticalPulley(turn: number): Part['shapes'] {
  return [
    tube(point(0, -0.016), point(0, 0.016), 0.055, 0x343e34),
    tube(point(0, -0.019), point(0, 0.019), 0.022, 0x969581),
    ...[0, Math.PI / 2].map((a) =>
      tube(
        point(Math.cos(a + turn) * -0.046, -0.019, Math.sin(a + turn) * -0.046),
        point(Math.cos(a + turn) * 0.046, -0.019, Math.sin(a + turn) * 0.046),
        0.006,
        0x727968,
      ),
    ),
  ];
}

function cornerBase(): Part['shapes'] {
  return [
    ...[-1, 1].map((s) =>
      box(
        -0.43,
        s * 0.31 - 0.07,
        -0.08,
        0.86,
        0.14,
        0.08,
        0x7d7868,
        'platformWeatheredWood',
      ),
    ),
    box(-0.4, -0.4, 0, 0.8, 0.8, 0.025, 0x4b5546),
    tube(point(0, 0, 0.025), point(0, 0, 0.19), 0.022, 0x9a9986),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((y) =>
        tube(
          point(x * 0.35, y * 0.35, 0.025),
          point(x * 0.35, y * 0.35, 0.047),
          0.022,
          0x96927d,
        ),
      ),
    ),
  ];
}

function horizontalPulley(radius: number): Part['shapes'] {
  return [
    tube(point(0, 0, -0.02), point(0, 0, 0.02), radius, 0x424d40),
    tube(point(0, 0, 0.021), point(0, 0, 0.025), radius - 0.025, 0x252f27),
    ...Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3;
      return tube(
        point(0, 0, 0.03),
        point(
          Math.cos(a) * (radius - 0.04),
          Math.sin(a) * (radius - 0.04),
          0.03,
        ),
        0.012,
        0x68725f,
      );
    }),
    tube(point(0, 0, 0.025), point(0, 0, 0.043), 0.043, 0x989782),
  ];
}

function continuationCover(): Part['shapes'] {
  return [
    box(-0.15, 0, -0.035, 0.3, 0.65, 0.2, 0x59604f),
    box(-0.17, 0, 0.165, 0.34, 0.65, 0.02, 0x737763),
    box(-0.17, 0.3, 0.185, 0.34, 0.014, 0.008, 0x414b3c),
  ];
}

export function wireGuideParts(progress: number) {
  return guideParts(0, { point: point(), yaw: 0 }, progress);
}

export function wireCornerParts(progress: number, origin = point()): Part[] {
  return [
    { id: 'wire-corner-base', origin, shapes: cornerBase() },
    ...WIRE_RADII.map((radius, i): Part => ({
      id: `wire-corner-wheel:${i}`,
      parent: 'wire-corner-base',
      origin: point(0, 0, WIRE_HEIGHTS[i]),
      yaw: ((i ? -1 : 1) * progress * 0.5) / radius,
      shapes: horizontalPulley(radius),
    })),
  ];
}

export const COVER_HALF = 0.46;
export function wireCornerCover(origin = point()): Part {
  const half = COVER_HALF,
    width = 2 * half;
  return {
    id: 'wire-corner-cover',
    origin,
    shapes: [
      ...corners.map(([x, y], i) => {
        const [u, v] = corners[(i + 1) % 4];
        return surface(
          [
            point(x, y, 0.025),
            point(u, v, 0.025),
            point(u, v, 0.23),
            point(x, y, 0.23),
          ],
          0x555f4d,
        );
      }),
      box(-half, -half, 0.23, width, width, 0.025, 0x747a64),
      box(-half, -0.008, 0.256, width, 0.016, 0.005, 0x3e493b),
      ...[-1, 1].map((x) =>
        box(x * 0.25 - 0.025, -0.025, 0.26, 0.05, 0.05, 0.012, 0x97977f),
      ),
    ],
  };
}

const corners = [
  [-0.44, -0.44],
  [0.44, -0.44],
  [0.44, 0.44],
  [-0.44, 0.44],
];

export function wireGuideAt(
  index: number,
  origin: ReturnType<typeof point>,
  yaw: number,
  progress: number,
) {
  return guideParts(index, { point: origin, yaw }, progress);
}
