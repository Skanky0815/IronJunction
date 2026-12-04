import { placeAssembly, point } from './modular/assembly';
import type { Assembly, Surface } from './modular/assembly';

export const CLEARANCE_MARKER = {
  radius: 0.14,
  bodyTop: 0.18,
  height: 0.32,
  baseRadius: 0.16,
  baseHeight: 0.035,
} as const;
const SEGMENTS = 32;
const radial = (radius: number, angle: number, z: number) =>
  point(radius * Math.cos(angle), radius * Math.sin(angle), z);
const paint = (index: number) =>
  Math.floor(((index + 4) % SEGMENTS) / 8) % 2 ? 0xa94432 : 0xe9e5d7;

function band(
  lowRadius: number,
  highRadius: number,
  low: number,
  high: number,
  painted: boolean,
): Surface[] {
  return Array.from({ length: SEGMENTS }, (_, i) => {
    const a = (i * Math.PI * 2) / SEGMENTS,
      b = ((i + 1) * Math.PI * 2) / SEGMENTS;
    return {
      kind: 'surface',
      color: painted ? paint(i) : 0x777268,
      points: [
        radial(lowRadius, a, low),
        radial(lowRadius, b, low),
        radial(highRadius, b, high),
        radial(highRadius, a, high),
      ],
    };
  });
}

function cap(): Surface[] {
  const { radius, bodyTop } = CLEARANCE_MARKER;
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 12,
      b = ((i + 1) * Math.PI) / 12;
    return band(
      radius * Math.cos(a),
      radius * Math.cos(b),
      bodyTop + radius * Math.sin(a),
      bodyTop + radius * Math.sin(b),
      true,
    );
  }).flat();
}

export function clearanceMarkerAssembly(yaw = 0): Assembly {
  const m = CLEARANCE_MARKER;
  return {
    id: 'clearance-marker',
    parts: [
      {
        id: 'marker',
        origin: point(),
        yaw,
        shapes: [
          ...band(m.baseRadius, m.baseRadius, 0, m.baseHeight, false),
          ...band(m.baseRadius, m.radius, m.baseHeight, m.baseHeight, false),
          ...band(m.radius, m.radius, m.baseHeight, m.bodyTop, true),
          ...cap(),
        ],
        anchors: { ground: point(), top: point(0, 0, m.height) },
      },
    ],
  };
}

export function clearanceMarkerParts(yaw = 0) {
  return placeAssembly(clearanceMarkerAssembly(yaw), {});
}
