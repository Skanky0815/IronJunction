import { signalWireAnchors } from './signal-wire-anchors';
import { point, placeAssembly, transform, project } from './modular/assembly';
import type { Part, Box, Vec3 } from './modular/assembly';
import type { Signal } from '../shared/types';
import { assemblyFaces, litColor } from './modular/mesh';
export type GroundSignalVariant = 'low' | 'mast';
export const GROUND_SIGNAL_SPECS = {
  low: { top: 1.3, center: 0.88, width: 0.68, depth: 0.28 },
  mast: { top: 4.8, center: 4.38, width: 0.68, depth: 0.28 },
} as const;
const LOW_SIGNALS = new Set(['SpD', 'SpS', 'SpM', 'SpI']);
export const groundSignalVariant = (
  signal: Pick<Signal, 'id'>,
): GroundSignalVariant => (LOW_SIGNALS.has(signal.id) ? 'low' : 'mast');
const box = (
  from: Vec3,
  size: Vec3,
  color: number,
  material?: Box['material'],
): Box => ({ kind: 'box', from, size, color, material });
const part = (
  id: string,
  parent: string | undefined,
  origin: Vec3,
  shapes: Part['shapes'],
  anchors?: Part['anchors'],
): Part => ({ id, parent, origin, shapes, anchors });
export function groundSignalAssembly(variant: GroundSignalVariant) {
  const { center, top } = GROUND_SIGNAL_SPECS[variant];
  return {
    id: `sperrsignal-${variant}`,
    parts: [
      ...supportParts(center),
      ...headParts(center, top),
      ...(variant === 'mast' ? ladder(center) : []),
    ],
  };
}
function supportParts(center: number): Part[] {
  return [
    part(
      'foot',
      undefined,
      point(),
      [box(point(-0.25, -0.25, 0), point(0.5, 0.5, 0.12), 0x8a8778, 'stone')],
      signalWireAnchors(),
    ),
    part(
      'mast',
      'foot',
      point(0, 0, 0.12),
      [
        box(
          point(-0.07, -0.07, 0),
          point(0.14, 0.14, center - 0.42),
          0x5b6258,
          'iron',
        ),
      ],
      { head: point(0, 0, center - 0.12) },
    ),
    drivePart(center),
  ];
}
function headParts(center: number, top: number): Part[] {
  return [
    part('housing', 'foot', point(0, 0, center), caseShapes(), {
      blade: point(0, 0.147, 0),
      lamp: point(),
    }),
    part('rain-cap', 'housing', point(), [
      box(
        point(-0.38, -0.17, 0.36),
        point(0.76, 0.34, top - center - 0.36),
        0x4b5146,
      ),
    ]),
    part('number-plate', 'housing', point(0, 0.15, -0.32), [
      box(point(-0.17, 0, -0.08), point(0.34, 0.025, 0.12), 0xddd8c7),
    ]),
  ];
}
function ladder(center: number): Part[] {
  return [
    {
      id: 'ladder',
      parent: 'foot',
      origin: point(),
      shapes: [
        ...[-1, 1].map((s) =>
          box(
            point(s * 0.12 - 0.015, -0.18, 0.15),
            point(0.03, 0.03, center - 0.25),
            0x656b5d,
          ),
        ),
        ...Array.from({ length: 14 }, (_, i) =>
          box(
            point(-0.12, -0.18, 0.2 + i * 0.28),
            point(0.24, 0.03, 0.025),
            0x727666,
          ),
        ),
      ],
    },
  ];
}
export const groundSignalParts = (variant: GroundSignalVariant, yaw = 0) =>
  placeAssembly(groundSignalAssembly(variant), {}).map((part) => ({
    ...part,
    angle: part.angle + yaw,
    position: transform(part.position, point(), yaw),
  }));
export type SignalPolygon = { points: number[]; color: number; alpha?: number };
export function groundSignalFace(
  variant: GroundSignalVariant,
  angle: number,
  yaw: number,
  front = false,
): SignalPolygon[] {
  const z = GROUND_SIGNAL_SPECS[variant].center;
  const blade = groundSignalBlade(variant, angle);
  return [
    faceCircle(0.3, 0x171f1a, z, yaw, front),
    faceCircle(0.268, 0xeee9d9, z, yaw, front),
    {
      points: blade.shapes[0].points.flatMap((p) =>
        facePoint(p.x, p.z, yaw, front),
      ),
      color: 0x18211b,
    },
  ];
}
function faceCircle(
  radius: number,
  color: number,
  z: number,
  yaw: number,
  front: boolean,
) {
  return {
    points: Array.from({ length: 48 }, (_, i) =>
      facePoint(
        radius * Math.cos((i * Math.PI) / 24),
        z + radius * Math.sin((i * Math.PI) / 24),
        yaw,
        front,
      ),
    ).flat(),
    color,
  };
}
export function groundSignalBlade(variant: GroundSignalVariant, angle: number) {
  const z = GROUND_SIGNAL_SPECS[variant].center;
  const points = [
    [-0.263, -0.046],
    [0.263, -0.046],
    [0.263, 0.046],
    [-0.263, 0.046],
  ].map(([x, h]) => {
    const a = x * Math.cos(angle) - h * Math.sin(angle),
      b = x * Math.sin(angle) + h * Math.cos(angle);
    return point(a, 0.147, z + b);
  });
  return {
    id: 'blade',
    origin: point(),
    anchors: { pivot: point(0, 0.147, z) },
    shapes: [{ kind: 'surface' as const, points, color: 0x18211b }],
  };
}
export function groundSignalHead(variant: GroundSignalVariant, yaw: number) {
  const [x, y] = facePoint(0, GROUND_SIGNAL_SPECS[variant].center, yaw);
  return { x, y };
}
function facePoint(x: number, z: number, yaw: number, front = false) {
  if (front) return [x, -z];
  const p = project(transform(point(x, 0.147, z), point(), yaw));
  return [p.x, p.y];
}
export function groundSignalPolygons(
  variant: GroundSignalVariant,
  angle: number,
  yaw = -Math.PI / 8,
): SignalPolygon[] {
  return [
    ...assemblyFaces(groundSignalParts(variant, yaw)).map((f) => ({
      points: f.points.flatMap((p) => {
        const q = project(p);
        return [q.x, q.y];
      }),
      color: litColor(f.color, f.light),
      alpha: f.alpha,
    })),
    ...groundSignalFace(variant, angle, yaw),
  ];
}

export function groundSignalNumberAnchor(
  variant: GroundSignalVariant,
  yaw: number,
) {
  return project(
    transform(
      point(0, 0.178, GROUND_SIGNAL_SPECS[variant].center - 0.34),
      point(),
      yaw,
    ),
  );
}

function caseShapes(): Part['shapes'] {
  return [
    box(point(-0.34, -0.14, -0.36), point(0.68, 0.28, 0.72), 0x32392f),
    {
      kind: 'surface',
      material: 'iron',
      color: 0xffffff,
      alpha: 0.32,
      points: [
        point(-0.32, 0.141, -0.34),
        point(0.32, 0.141, -0.34),
        point(0.32, 0.141, 0.34),
        point(-0.32, 0.141, 0.34),
      ],
    },
    ...[-1, 1].map((s) =>
      box(
        point(s * 0.32 - 0.012, 0.141, -0.34),
        point(0.024, 0.02, 0.68),
        0x606357,
      ),
    ),
  ];
}

function drivePart(center: number): Part {
  return part('operating-rod', 'foot', point(0.15, 0, 0.12), [
    box(point(0.09, -0.02, 0.2), point(0.025, 0.025, center - 0.55), 0x6a6d60),
  ]);
}

const FACE_LAYER = 0.012;
export function groundFacePart(variant: GroundSignalVariant, angle: number) {
  const z = GROUND_SIGNAL_SPECS[variant].center;
  const disc = (radius: number, color: number, layer: number) => ({
    kind: 'surface' as const,
    color,
    points: Array.from({ length: 48 }, (_, i) =>
      point(
        radius * Math.cos((i * Math.PI) / 24),
        0.147 + layer * FACE_LAYER,
        z + radius * Math.sin((i * Math.PI) / 24),
      ),
    ),
  });
  const blade = groundSignalBlade(variant, angle).shapes.map((shape) => ({
    ...shape,
    points: shape.points.map((p) => point(p.x, p.y + 2 * FACE_LAYER, p.z)),
  }));
  return {
    id: 'face',
    origin: point(),
    shapes: [disc(0.3, 0x171f1a, 0), disc(0.268, 0xeee9d9, 1), ...blade],
  };
}
export const groundSignalNumberPoint = (variant: GroundSignalVariant) =>
  point(0, 0.178, GROUND_SIGNAL_SPECS[variant].center - 0.34);
