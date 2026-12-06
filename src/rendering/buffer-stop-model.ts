import { point, placeAssembly, transform } from './modular/assembly';
import type { Assembly, Box, Part, Surface, Vec3 } from './modular/assembly';
import { boardAssembly } from './static-board-model';
import { RAIL_COLORS } from './tracks/track3d/track3d-profile';

export const BUFFER_STOP = {
  gauge: 1.435,
  width: 2.8,
  contactHeight: 1.05,
  beamDepth: 0.24,
  beamHeight: 0.3,
  approachFoot: 0.85,
  rearFoot: -2.6,
  endRailClearance: 2.2,
} as const;
export const bufferStopSetback = () =>
  -BUFFER_STOP.rearFoot + BUFFER_STOP.endRailClearance;

const box = (
  from: Vec3,
  size: Vec3,
  color: number,
  material: Box['material'],
): Box => ({ kind: 'box', from, size, color, material });
const part = (
  id: string,
  shapes: Part['shapes'],
  anchors?: Part['anchors'],
): Part => ({ id, origin: point(), shapes, anchors });

function curve(a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
  return Array.from({ length: 19 }, (_, i) => {
    const t = i / 18,
      s = 1 - t;
    return point(
      0,
      s ** 3 * a.y + 3 * s ** 2 * t * b.y + 3 * s * t ** 2 * c.y + t ** 3 * d.y,
      s ** 3 * a.z + 3 * s ** 2 * t * b.z + 3 * s * t ** 2 * c.z + t ** 3 * d.z,
    );
  });
}
function profileSurface(points: Vec3[], color: number): Surface {
  return { kind: 'surface', points, color };
}
const FRAME = {
  web: RAIL_COLORS.web,
  foot: RAIL_COLORS.foot,
  plate: RAIL_COLORS.foot,
};
const railFace = (offset: number, flange: boolean) =>
  flange && offset < 0 ? FRAME.foot : FRAME.web;
function quad(
  at: (p: Vec3, side: number, offset: number) => Vec3,
  a: Vec3,
  b: Vec3,
  side: number,
  offset: number,
  flange: boolean,
) {
  const corners = flange
    ? [
        [-0.055, offset],
        [0.055, offset],
      ]
    : [
        [side, -0.06],
        [side, 0.06],
      ];
  const [u, v] = corners;
  return profileSurface(
    [
      at(a, ...(u as [number, number])),
      at(b, ...(u as [number, number])),
      at(b, ...(v as [number, number])),
      at(a, ...(v as [number, number])),
    ],
    railFace(offset, flange),
  );
}
function segment(a: Vec3, b: Vec3, x: number): Surface[] {
  const dy = b.y - a.y,
    dz = b.z - a.z,
    length = Math.hypot(dy, dz);
  const at = (p: Vec3, side: number, offset: number) =>
    point(x + side, p.y - (dz / length) * offset, p.z + (dy / length) * offset);
  return [
    ...[-0.06, 0.06].map((offset) => quad(at, a, b, 0, offset, true)),
    ...[-0.009, 0.009].map((side) => quad(at, a, b, side, 0, false)),
  ];
}
function profile(path: Vec3[], x: number): Surface[] {
  return path.slice(1).flatMap((b, i) => segment(path[i], b, x));
}
function framePaths() {
  return [
    curve(
      point(0, 2.6, 0.1),
      point(0, 1.4, 0.08),
      point(0, 0.95, 1.05),
      point(0, 0, 1.05),
    ),
    curve(
      point(0, 0, 1.05),
      point(0, 1.65, 1.05),
      point(0, 1.75, 0.15),
      point(0, 0.9, 0.15),
    ),
    curve(
      point(0, 0.9, 0.15),
      point(0, 0.4, 0.15),
      point(0, 0.45, 0.68),
      point(0, 0.88, 0.55),
    ),
    [point(0, -0.85, 0.1), point(0, -0.12, 0.93)],
  ];
}
function railFrame(x: number): Part {
  return part(
    `rail-frame-${x < 0 ? 'left' : 'right'}`,
    framePaths().flatMap((path) =>
      profile(
        path.map((p) => point(p.x, -p.y, p.z)),
        x,
      ),
    ),
    {
      rail: point(x, BUFFER_STOP.rearFoot, 0.1),
      beam: point(x, 0, 1.05),
      approach: point(x, BUFFER_STOP.approachFoot, 0.1),
    },
  );
}
function beam(): Part {
  return part(
    'buffer-beam',
    [box(point(-1.4, -0.24, 0.9), point(2.8, 0.24, 0.3), 0x8a8270, 'timber')],
    {
      contact: point(0, 0, 1.05),
      leftBuffer: point(-0.875, 0, 1.05),
      rightBuffer: point(0.875, 0, 1.05),
    },
  );
}
function bolts(x: number): Part['shapes'] {
  return [0.94, 1.16].map((z) => ({
    kind: 'tube',
    from: point(x, 0.022, z),
    to: point(x, 0.04, z),
    radius: 0.026,
    color: FRAME.plate,
  }));
}
function plates(x: number): Part['shapes'] {
  return [
    box(
      point(x - 0.085, 0.004, 0.88),
      point(0.17, 0.018, 0.34),
      FRAME.plate,
      'iron',
    ),
    ...[0.85, -2.4].map((y) =>
      box(
        point(x - 0.13, y - 0.15, 0.065),
        point(0.26, 0.3, 0.025),
        FRAME.plate,
        'iron',
      ),
    ),
    ...bolts(x),
  ];
}
function fasteners(): Part {
  return part(
    'mounting-plates',
    [-BUFFER_STOP.gauge / 2, BUFFER_STOP.gauge / 2].flatMap(plates),
  );
}
function signPost(p: Part): Part {
  return {
    ...p,
    id: `buffer-board-${p.id}`,
    parent:
      p.parent && p.parent !== 'footing'
        ? `buffer-board-${p.parent}`
        : undefined,
    origin: p.id === 'post' ? point(0, -0.28, 0.65) : p.origin,
    shapes:
      p.id === 'post'
        ? [
            box(
              point(-0.04, -0.09, 0.55),
              point(0.08, 0.08, 0.42),
              0x73684e,
              'timber',
            ),
          ]
        : p.shapes,
  };
}
function haltBoard(): Part[] {
  return [
    ...boardAssembly('halt')
      .parts.filter((p) => p.id !== 'footing')
      .map(signPost),
    {
      ...part('buffer-board-red-face', [
        box(
          point(-0.24, 0.036, 0.845),
          point(0.48, 0.004, 0.37),
          0xa53b2c,
          undefined,
        ),
      ]),
      parent: 'buffer-board-plate',
    },
  ];
}
export function bufferStopAssembly(withBoard = true): Assembly {
  return {
    id: 'country-railway-buffer-stop',
    parts: [
      railFrame(-BUFFER_STOP.gauge / 2),
      railFrame(BUFFER_STOP.gauge / 2),
      beam(),
      fasteners(),
      ...(withBoard ? haltBoard() : []),
    ],
  };
}
export function bufferStopParts(yaw: number, withBoard = true) {
  return placeAssembly(bufferStopAssembly(withBoard), {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), yaw),
    angle: p.angle + yaw,
  }));
}
