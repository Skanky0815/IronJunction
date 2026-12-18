import {
  circularArc,
  composite,
  line,
  offsetSample,
} from '../simulation/geometry';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import type { Point } from '../shared/types';

import { ROAD_PORTAL } from './westhafen-sites';
import { THROUGH_SPACING } from '../test-levels/westhafen-layout';
import { VIADUCT_HALF_WIDTH } from './viaduct-arches';
const SPAN = 3.8;
const SPRING = 2.45;
const RISE = 2.65;
const OUTER = 6.5;
const HALF_DEPTH = THROUGH_SPACING / 2 + VIADUCT_HALF_WIDTH + 0.04;
const TOP = 5.98;
const STONE = 0xc3b29a;
const BRICK = 0xa36952;

export function westhafenRoadGap(p: Point, margin: number) {
  return (
    Math.abs(p.x - ROAD_PORTAL.x) < SPAN + margin &&
    Math.abs(p.y - ROAD_PORTAL.y) < HALF_DEPTH + 1
  );
}

const arch = (i: number, y: number, rim = 0) => {
  const angle = Math.PI * (1 - i / 16);
  return point(
    Math.cos(angle) * (SPAN + rim),
    y,
    SPRING + Math.sin(angle) * (RISE + rim),
  );
};

function archWall(y: number) {
  const opening = Array.from({ length: 17 }, (_, i) => arch(i, y));
  return surface(
    [
      point(-OUTER, y),
      point(-SPAN, y),
      ...opening,
      point(SPAN, y),
      point(OUTER, y),
      point(OUTER, y, TOP),
      point(-OUTER, y, TOP),
    ],
    BRICK,
    'brick',
  );
}

function archRing(y: number) {
  return Array.from({ length: 16 }, (_, i) =>
    surface(
      [arch(i, y), arch(i + 1, y), arch(i + 1, y, 0.43), arch(i, y, 0.43)],
      STONE,
      'platformStone',
    ),
  );
}

function vault() {
  const a = -HALF_DEPTH;
  const b = HALF_DEPTH;
  return Array.from({ length: 16 }, (_, i) =>
    surface(
      [arch(i, a), arch(i + 1, a), arch(i + 1, b), arch(i, b)],
      0x8c6b59,
      'brick',
    ),
  );
}

const WALL_STONE = 0x93816d;

function portalFace(y: number) {
  return [
    archWall(y),
    box(
      -OUTER,
      y - 0.16,
      TOP - 0.08,
      OUTER * 2,
      0.32,
      0.26,
      STONE,
      'platformStone',
    ),
    ...portalRail(y),
    ...archRing(y + Math.sign(y) * 0.018),
    ...[-SPAN - 0.43, SPAN].map((x) =>
      box(x, y - 0.18, 0, 0.43, 0.36, SPRING, STONE, 'platformStone'),
    ),
  ];
}

function sideWall(x: number) {
  return surface(
    [
      point(x, -HALF_DEPTH),
      point(x, HALF_DEPTH),
      point(x, HALF_DEPTH, SPRING),
      point(x, -HALF_DEPTH, SPRING),
    ],
    WALL_STONE,
    'platformStone',
  );
}

export function westhafenPortalParts(): Part[] {
  return [
    {
      id: 'westhafen:portal',
      origin: point(),
      shapes: [
        ...portalFace(-HALF_DEPTH),
        ...portalFace(HALF_DEPTH),
        ...vault(),
        sideWall(-SPAN),
        sideWall(SPAN),
        box(
          -OUTER,
          -HALF_DEPTH,
          TOP - 0.22,
          OUTER * 2,
          HALF_DEPTH * 2,
          0.22,
          BRICK,
          'brick',
        ),
      ],
    },
  ];
}

const turn = Math.PI / 2;
const axis = composite([
  line(point(-87, -52), point(-22, -52)),
  ...circularArc(point(-22, -30), 22, -turn, turn),
  line(point(0, -30), point(0, 17.5)),
  ...circularArc(point(-17, 17.5), 17, 0, turn),
  line(point(-17, 34.5), point(-87, 34.5)),
]);
const fork = axis.length - 70 - 17 * turn;

export function streetLevel(x: number, y: number) {
  if (y >= -10) return 0;
  const arc = 22 * turn;
  const distance =
    x <= -22
      ? arc - 22 - x
      : y >= -30
        ? -y - 30
        : 22 * Math.atan2(-30 - y, x + 22);
  return 6 * Math.min(1, (distance + 20) / (arc + 85));
}

function roadStrip(
  left: number,
  right: number,
  height: number,
  color: number,
  segment = 0,
) {
  const start = segment === 2 ? fork + 12 : 0;
  const end = segment === 1 ? fork : axis.length;
  const count = Math.ceil((end - start) / 1.5);
  const at = (i: number, offset: number) => {
    const p = offsetSample(axis, start + ((end - start) * i) / count, offset);
    return point(p.x, p.y, height + streetLevel(p.x, p.y));
  };
  return Array.from({ length: count }, (_, i) =>
    surface(
      [at(i, left), at(i + 1, left), at(i + 1, right), at(i, right)],
      color,
      segment === -1 ? 'paving' : 'platformStone',
    ),
  );
}

function roadLamp(x: number, y: number) {
  const z = streetLevel(x, y);
  const at = (h: number) => point(x, y, h + z);
  const metal = 0x343e38;
  return [
    tube(at(0), at(0.65), 0.17, metal, 'platformIron'),
    tube(at(0.65), at(4), 0.077, metal, 'platformIron'),
    box(x - 0.21, y - 0.21, z + 3.98, 0.42, 0.42, 0.09, metal, 'platformIron'),
    box(x - 0.18, y - 0.18, z + 4.07, 0.36, 0.36, 0.48, 0xe3ce99, 'lampGlass'),
    box(x - 0.26, y - 0.26, z + 4.55, 0.52, 0.52, 0.12, metal, 'platformIron'),
    tube(at(4.67), at(4.86), 0.065, metal, 'platformIron'),
  ];
}

export function westhafenRoadParts(): Part[] {
  return [
    {
      id: 'westhafen:street',
      origin: point(),
      shapes: [
        ...roadStrip(-3.45, 3.45, 0.041, 0xa69b8a, -1),
        ...[-1, 1].flatMap((s) => [
          ...(s === -1 ? [1, 2] : [0]).flatMap((segment) => [
            ...roadStrip(s * 2.7, s * 3.47, 0.075, 0x897e70, segment),
            ...roadStrip(s * 2.59, s * 2.71, 0.083, STONE, segment),
          ]),
          ...roadLamp(3.12, s * 13),
          ...roadLamp(-44, s === 1 ? 37.53 : -55.03),
        ]),
      ],
    },
  ];
}

function portalRail(y: number) {
  return [
    ...[0.52, 1.04].map((h) =>
      box(
        -OUTER,
        y - 0.04,
        TOP + h,
        2 * OUTER,
        0.08,
        0.08,
        0x35463e,
        'platformIron',
      ),
    ),
    ...Array.from({ length: 7 }, (_, i) =>
      box(
        -6 + i * 2 - 0.05,
        y - 0.05,
        TOP + 0.16,
        0.1,
        0.1,
        0.96,
        0x35463e,
        'platformIron',
      ),
    ),
  ];
}
