import { point, placeAssembly, transform } from './modular/assembly';
import type { Assembly, Box, Part, Surface, Vec3 } from './modular/assembly';
export type BoardKind = 'stop' | 'shuntLimit' | 'halt';
export const BOARD_DISPLAY_YAW = -Math.PI / 8;
export function boardDisplayYaw(trackAngle: number) {
  const axis =
    Math.atan2(Math.sin(trackAngle * 2), Math.cos(trackAngle * 2)) / 2;
  return Math.max(
    -Math.PI / 3,
    Math.min(Math.PI / 3, axis + BOARD_DISPLAY_YAW),
  );
}
export const BOARD_SPECS = {
  stop: { label: 'H-Halttafel', width: 0.35, height: 0.5, top: 2.5 },
  shuntLimit: { label: 'Rangierhalttafel', width: 0.35, height: 0.5, top: 2.5 },
  halt: {
    label: 'Haltscheibe · Sh 2 / Signal 6 b',
    width: 0.55,
    height: 0.44,
    top: 1.25,
  },
} as const;
export const boardFrontVisible = (yaw: number) => Math.cos(yaw) > 1e-6;
export function boardOutline(kind: BoardKind): Vec3[] {
  const { width: w, height: h, top } = BOARD_SPECS[kind],
    low = top - h;
  if (kind !== 'shuntLimit')
    return [
      point(-w / 2, 0, low),
      point(w / 2, 0, low),
      point(w / 2, 0, top),
      point(-w / 2, 0, top),
    ];
  return [
    point(-w / 2, 0, low),
    point(w / 2, 0, low),
    ...Array.from({ length: 17 }, (_, i) => {
      const a = (i * Math.PI) / 16;
      return point(
        (Math.cos(a) * w) / 2,
        0,
        top - w / 2 + (Math.sin(a) * w) / 2,
      );
    }),
  ];
}
const box = (
  from: Vec3,
  size: Vec3,
  color: number,
  material?: Box['material'],
): Box => ({ kind: 'box', from, size, color, material });
function plate(kind: BoardKind): Surface[] {
  const outline = boardOutline(kind),
    front = outline.map((p) => ({ ...p, y: 0.035 })),
    back = outline.map((p) => ({ ...p, y: -0.015 }));
  return [
    { kind: 'surface', points: front.toReversed(), color: 0xe9e5d7 },
    { kind: 'surface', points: back, color: 0x62685f },
    ...front.map((p, i) => ({
      kind: 'surface' as const,
      points: [
        p,
        front[(i + 1) % front.length],
        back[(i + 1) % back.length],
        back[i],
      ],
      color: 0x77786b,
    })),
  ];
}
function support(kind: BoardKind): Part[] {
  const s = BOARD_SPECS[kind];
  return [
    {
      id: 'footing',
      origin: point(),
      shapes: [box(point(-0.11, -0.12, 0), point(0.22, 0.22, 0.035), 0x8e8d7c)],
      anchors: { ground: point() },
    },
    {
      id: 'post',
      parent: 'footing',
      origin: point(),
      shapes: [
        box(
          point(-0.04, -0.09, 0.035),
          point(0.08, 0.08, s.top - 0.28),
          0x73684e,
          'timber',
        ),
      ],
      anchors: { top: point(0, -0.05, s.top - 0.245) },
    },
    mounts(kind),
  ];
}
function mounts(kind: BoardKind): Part {
  const s = BOARD_SPECS[kind],
    center = s.top - s.height / 2;
  return {
    id: 'mounts',
    parent: 'post',
    origin: point(),
    shapes: [-1, 1].map((side) =>
      box(
        point(-s.width * 0.4, -0.025, center + side * s.height * 0.29 - 0.01),
        point(s.width * 0.8, 0.035, 0.02),
        0x4a514b,
        'iron',
      ),
    ),
    anchors: { attachment: point(0, 0.035, center) },
  };
}
export function boardAssembly(kind: BoardKind): Assembly {
  const s = BOARD_SPECS[kind];
  return {
    id: `static-board-${kind}-draft`,
    parts: [
      ...support(kind),
      {
        id: 'plate',
        parent: 'mounts',
        origin: point(),
        shapes: plate(kind),
        anchors: {
          center: point(0, 0.035, s.top - s.height / 2),
          top: point(0, 0.035, s.top),
          front: point(0, 0.2, s.top - s.height / 2),
        },
      },
    ],
  };
}
export const boardParts = (kind: BoardKind, yaw: number) =>
  placeAssembly(boardAssembly(kind), {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), yaw),
    angle: p.angle + yaw,
  }));
