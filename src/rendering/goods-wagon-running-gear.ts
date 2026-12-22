import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonPart, wheelRing } from './goods-wagon-primitives';

export function wagonRunningGear(axleBase = 4.5, brakeShoes = true, phase = 0) {
  return [-axleBase / 2, axleBase / 2].flatMap((x, i) =>
    wagonAxle(x, i, brakeShoes, phase),
  );
}

export function wagonAxle(
  x: number,
  i: number,
  brakeShoes: boolean,
  phase = 0,
  segments = 6,
) {
  const axle = tube(point(0, -0.99, 0.5), point(0, 0.99, 0.5), 0.065, 0x43453e);
  const pair = (
    key: string,
    build: (side: number) => ReturnType<typeof wagonPart>['shapes'],
  ) =>
    [-1, 1].map((side) =>
      wagonPart(`${key}:${i}:${side}`, build(side), point(x)),
    );
  return [
    wagonPart(`axle:${i}`, [axle], point(x)),
    ...pair('wheel', wheel),
    ...pair('wheel-spokes', (side) => wheelSpokes(side, phase)),
    ...pair('suspension', (side) => suspension(side, segments)),
    ...(brakeShoes ? pair('brakes', brakes) : []),
  ];
}
function wheel(side: number) {
  const y = side * 0.75;
  return [
    ...wheelRing(0, y, 0.5, 0.5, 0.405, 0.14, 0x62655d),
    ...wheelRing(0, y - side * 0.063, 0.5, 0.525, 0.47, 0.025, 0x363a35),
    tube(point(0, y - 0.085, 0.5), point(0, y + 0.085, 0.5), 0.105, 0x4b5047),
  ];
}
function suspension(side: number, segments: number) {
  const y = side * 0.99;
  return [
    ...Array.from({ length: 5 }, (_, layer) => leaf(y, layer, segments)).flat(),
    box(-0.15, y - 0.11, 0.45, 0.3, 0.22, 0.27, 0x30372e),
    box(-0.11, y + side * 0.11 - 0.025, 0.49, 0.22, 0.05, 0.18, 0x4e5247),
    ...[-1, 1].map((end) =>
      tube(
        point(end * 0.38, y, 1.07),
        point(end * 0.16, y, 0.57),
        0.042,
        0x343b33,
      ),
    ),
    ...[-1, 1].map((end) =>
      box(end * 0.62 - 0.04, y - 0.08, 0.9, 0.08, 0.16, 0.23, 0x3a4036),
    ),
    box(-0.065, y - 0.09, 0.72, 0.13, 0.18, 0.22, 0x3e4338),
  ];
}
function leaf(y: number, layer: number, segments: number) {
  const half = 0.62 - layer * 0.075;
  const step = (2 * half) / segments;
  return Array.from({ length: segments }, (_, i) => {
    const a = -half + i * step,
      b = a + step;
    return tube(
      point(a, y, 0.8 + a * a * 0.52 - layer * 0.022),
      point(b, y, 0.8 + b * b * 0.52 - layer * 0.022),
      0.022,
      layer % 2 ? 0x525647 : 0x444b3e,
    );
  });
}
function brakes(side: number) {
  return [-1, 1].flatMap((end) => [
    box(
      end * 0.51 - 0.055,
      side * 0.75 - 0.08,
      0.25,
      0.11,
      0.16,
      0.34,
      0x49453b,
    ),
    tube(
      point(end * 0.51, side * 0.83, 0.55),
      point(end * 0.65, side * 0.83, 1.05),
      0.023,
      0x3c4438,
    ),
  ]);
}

export function wheelSpokes(side: number, phase: number) {
  const y = side * 0.75;
  return [
    ...Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8 + phase;
      return tube(
        point(Math.cos(a) * 0.09, y, 0.5 + Math.sin(a) * 0.09),
        point(Math.cos(a) * 0.412, y, 0.5 + Math.sin(a) * 0.412),
        0.027,
        0x343b34,
      );
    }),
  ];
}
