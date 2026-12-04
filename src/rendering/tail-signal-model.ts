import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export type TailSignalKind = 'upper' | 'disc';
export const TAIL_SIGNAL = { width: 0.4, height: 0.35, radius: 0.18 };
const WHITE = 0xeee9da,
  RED = 0xac352c,
  METAL = 0x394237;

export function tailSignalPart(kind: TailSignalKind, origin = point()): Part {
  return {
    id: `tail-signal:${kind}`,
    origin,
    anchors: {
      mounting: point(),
      face: point(0.018, 0, kind === 'upper' ? 0.22 : -0.12),
    },
    shapes: kind === 'upper' ? upperShapes() : discShapes(),
  };
}

function upperShapes(): Part['shapes'] {
  const w = TAIL_SIGNAL.width / 2,
    h = TAIL_SIGNAL.height / 2;
  return [
    tube(point(0, 0, -0.07), point(0, 0, 0.22), 0.015, METAL),
    box(-0.012, -w, 0.22 - h, 0.024, w * 2, h * 2, METAL),
    ...[-1, 1].flatMap((side) => upperFace(side * 0.013, w - 0.012, h - 0.012)),
    ...[-1, 1].map((side) =>
      box(side * 0.014 - 0.002, -0.018, 0.12, 0.004, 0.036, 0.07, 0x777a6b),
    ),
  ];
}

function upperFace(x: number, w: number, h: number): Part['shapes'] {
  const p = (y: number, z: number) => point(x, y, z + 0.22);
  return [
    surface([p(-w, -h), p(w, -h), p(w, h), p(-w, h)], WHITE),
    surface([p(-w, -h), p(0, 0), p(-w, h)], RED),
    surface([p(w, -h), p(w, h), p(0, 0)], RED),
  ];
}

function discShapes(): Part['shapes'] {
  return [
    tube(point(-0.05, 0, 0.05), point(0, 0, 0), 0.014, METAL),
    circle(-0.01, TAIL_SIGNAL.radius, METAL),
    circle(0.01, TAIL_SIGNAL.radius, WHITE),
    circle(0.011, TAIL_SIGNAL.radius - 0.025, RED),
  ];
}

function circle(x: number, radius: number, color: number) {
  return surface(
    Array.from({ length: 32 }, (_, i) => {
      const angle = (i * Math.PI) / 16;
      return point(
        x,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius - 0.12,
      );
    }),
    color,
  );
}

export function placeTailParts(parts: Part[], yaw: number, origin = point()) {
  return placeAssembly({ id: 'tail-signals', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, origin, yaw),
    angle: p.angle + yaw,
  }));
}
