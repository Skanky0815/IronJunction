import { point } from '../modular/assembly';
import type { Vec3 } from '../modular/assembly';

export const WIRE_CORNER = point(2, 0.65);
export const WIRE_RADII = [0.35, 0.25] as const;
export const WIRE_HEIGHTS = [0.08, 0.14] as const;
export const WIRE_START = 0.38;
export const WIRE_END = 5.2;

export type WireRun = {
  id: string;
  radius: number;
  height: number;
  points: Vec3[];
};

export function wireTransmissionRuns(): WireRun[] {
  return WIRE_RADII.map((radius, i) => {
    const height = WIRE_HEIGHTS[i];
    const arc = Array.from({ length: 25 }, (_, j) => {
      const a = -Math.PI / 2 + (j * Math.PI) / 48;
      return point(
        WIRE_CORNER.x + Math.cos(a) * radius,
        WIRE_CORNER.y + Math.sin(a) * radius,
        height,
      );
    });
    return {
      id: `wire:${i}`,
      radius,
      height,
      points: [
        point(WIRE_START, WIRE_CORNER.y - radius, height),
        ...arc,
        point(WIRE_CORNER.x + radius, WIRE_END, height),
      ],
    };
  });
}

export function wireGuideStations() {
  return [
    { point: point(1.1, 0.35), yaw: 0 },
    ...[1.4, 3, 4.6].map((y) => ({ point: point(2.3, y), yaw: Math.PI / 2 })),
  ];
}
