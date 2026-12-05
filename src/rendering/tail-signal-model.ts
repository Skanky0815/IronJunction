import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export type TailSignalKind = 'upper' | 'disc';
export const TAIL_SIGNAL = { width: 0.4, height: 0.35, radius: 0.18 };
const DISC_RISE = -0.45,
  DISC_SHIFT = 0,
  DISC_FACE = 0.03;
const WHITE = 0xeee9da,
  RED = 0xac352c,
  METAL = 0x394237;

export function tailSignalPart(kind: TailSignalKind, origin = point()): Part {
  return {
    id: `tail-signal:${kind}`,
    origin,
    anchors: {
      mounting: point(),
      face:
        kind === 'upper'
          ? point(0.05, 0, 0.22)
          : point(DISC_FACE + 0.02, DISC_SHIFT, DISC_RISE),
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
    ...[-1, 1].flatMap((side) => upperFace(side, w - 0.012, h - 0.012)),
    ...[-1, 1].map((side) =>
      box(side * 0.014 - 0.002, -0.018, 0.12, 0.004, 0.036, 0.07, 0x777a6b),
    ),
  ];
}

function upperFace(side: number, w: number, h: number): Part['shapes'] {
  const p = (y: number, z: number, lift = 0) =>
    point(side * (0.02 + lift), y, z + 0.22);
  const facing = (points: ReturnType<typeof p>[]) =>
    side > 0 ? points : points.toReversed();
  return [
    surface(facing([p(-w, -h), p(w, -h), p(w, h), p(-w, h)]), WHITE),
    surface(facing([p(-w, -h, 0.006), p(0, 0, 0.006), p(-w, h, 0.006)]), RED),
    surface(facing([p(w, -h, 0.006), p(w, h, 0.006), p(0, 0, 0.006)]), RED),
  ];
}

function discShapes(): Part['shapes'] {
  const y = DISC_SHIFT,
    top = DISC_RISE + TAIL_SIGNAL.radius;
  return [
    tube(point(-0.03, y, 0.015), point(0.02, y, 0.015), 0.012, METAL),
    tube(point(-0.03, y, 0.015), point(-0.03, y, -0.03), 0.01, METAL),
    tube(point(0.02, y, 0.015), point(0.02, y, top - 0.02), 0.01, METAL),
    box(0.015, y - 0.03, top - 0.05, 0.03, 0.06, 0.06, METAL),
    circle(DISC_FACE, TAIL_SIGNAL.radius, METAL),
    circle(DISC_FACE + 0.011, TAIL_SIGNAL.radius, WHITE),
    circle(DISC_FACE + 0.019, TAIL_SIGNAL.radius - 0.025, RED),
  ];
}

function circle(x: number, radius: number, color: number) {
  return surface(
    Array.from({ length: 32 }, (_, i) => {
      const angle = (i * Math.PI) / 16;
      return point(
        x,
        Math.cos(angle) * radius + DISC_SHIFT,
        Math.sin(angle) * radius + DISC_RISE,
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
