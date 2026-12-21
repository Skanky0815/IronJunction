import type { PortalPlan } from '../levels/road-structures';
import { point, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
const STONE = 0xc3b29a;
const BRICK = 0xa36952;

function arch(p: PortalPlan, i: number, y: number, rim = 0) {
  const angle = Math.PI * (1 - i / 16);
  return point(
    Math.cos(angle) * (p.halfWidth + rim),
    y,
    p.spring + Math.sin(angle) * (p.rise + rim),
  );
}

function archWall(p: PortalPlan, y: number) {
  const opening = Array.from({ length: 17 }, (_, i) => arch(p, i, y));
  return surface(
    [
      point(-p.outerHalfWidth, y),
      point(-p.halfWidth, y),
      ...opening,
      point(p.halfWidth, y),
      point(p.outerHalfWidth, y),
      point(p.outerHalfWidth, y, p.top),
      point(-p.outerHalfWidth, y, p.top),
    ],
    BRICK,
    'brick',
  );
}

function archRing(p: PortalPlan, y: number) {
  return Array.from({ length: 16 }, (_, i) =>
    surface(
      [
        arch(p, i, y),
        arch(p, i + 1, y),
        arch(p, i + 1, y, 0.43),
        arch(p, i, y, 0.43),
      ],
      STONE,
      'platformStone',
    ),
  );
}

function vault(p: PortalPlan) {
  const a = -p.halfDepth;
  const b = p.halfDepth;
  return Array.from({ length: 16 }, (_, i) =>
    surface(
      [arch(p, i, a), arch(p, i + 1, a), arch(p, i + 1, b), arch(p, i, b)],
      0x8c6b59,
      'brick',
    ),
  );
}

const WALL_STONE = 0x93816d;

function portalFace(p: PortalPlan, y: number) {
  return [
    archWall(p, y),
    box(
      -p.outerHalfWidth,
      y - 0.16,
      p.top - 0.08,
      p.outerHalfWidth * 2,
      0.32,
      0.26,
      STONE,
      'platformStone',
    ),
    ...portalRail(p, y),
    ...archRing(p, y + Math.sign(y) * 0.018),
    ...[-p.halfWidth - 0.43, p.halfWidth].map((x) =>
      box(x, y - 0.18, 0, 0.43, 0.36, p.spring, STONE, 'platformStone'),
    ),
  ];
}

function sideWall(p: PortalPlan, x: number) {
  return surface(
    [
      point(x, -p.halfDepth),
      point(x, p.halfDepth),
      point(x, p.halfDepth, p.spring),
      point(x, -p.halfDepth, p.spring),
    ],
    WALL_STONE,
    'platformStone',
  );
}

function validatePortal(p: PortalPlan) {
  if (
    !Object.values(p).every(Number.isFinite) ||
    p.halfWidth <= 0 ||
    p.halfDepth <= 0 ||
    p.rise <= 0 ||
    p.spring <= 0 ||
    p.outerHalfWidth <= 0.5 ||
    p.outerHalfWidth < p.halfWidth + 0.43 ||
    p.top < p.spring + p.rise + 0.51
  )
    throw new RangeError('Ungültige Portalmaße');
}
export function portalParts(p: PortalPlan): Part[] {
  validatePortal(p);
  return [
    {
      id: 'road:portal',
      origin: point(),
      shapes: [
        ...portalFace(p, -p.halfDepth),
        ...portalFace(p, p.halfDepth),
        ...vault(p),
        sideWall(p, -p.halfWidth),
        sideWall(p, p.halfWidth),
        box(
          -p.outerHalfWidth,
          -p.halfDepth,
          p.top - 0.22,
          p.outerHalfWidth * 2,
          p.halfDepth * 2,
          0.22,
          BRICK,
          'brick',
        ),
      ],
    },
  ];
}

function portalRail(p: PortalPlan, y: number) {
  const extent = p.outerHalfWidth - 0.5;
  const count = Math.ceil(extent);
  return [
    ...[0.52, 1.04].map((h) =>
      box(
        -p.outerHalfWidth,
        y - 0.04,
        p.top + h,
        2 * p.outerHalfWidth,
        0.08,
        0.08,
        0x35463e,
        'platformIron',
      ),
    ),
    ...Array.from({ length: count + 1 }, (_, i) =>
      box(
        -extent + (i * 2 * extent) / count - 0.05,
        y - 0.05,
        p.top + 0.16,
        0.1,
        0.1,
        0.96,
        0x35463e,
        'platformIron',
      ),
    ),
  ];
}
