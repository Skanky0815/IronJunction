import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { extrude } from './t11-tank-body';
import { prussianLine } from './prussian-tank-lining';
import { cityOffsets } from '../shared/t11-geometry';

const { black, green, greenLight, steel } = T11;
const sides = [-1, 1];
const back = T11.frameRear - cityOffsets.t16.extension - T11.bunkerRearLean;
function corner(inset: number) {
  return Array.from({ length: 7 }, (_, i): [number, number] => {
    const a = (i * Math.PI) / 12,
      r = 0.16 - inset;
    return [back + 0.16 - r * Math.cos(a), 1.72 - r * Math.sin(a)];
  });
}
function bunkerPanel(s: number, rear: number) {
  const y = s * 1.29;
  const trim: [number, number][] = [
    [rear - 0.045, 1.63],
    [rear - 0.045, 2.63],
    [back + 0.07, 2.63],
    ...corner(0.07),
    [rear - 0.045, 1.63],
  ];
  return [
    ...extrude(
      [[back, 2.7], ...corner(0), [rear, 1.56], [rear, 2.7]],
      y - (s > 0 ? 0.065 : 0),
      0.065,
      green,
    ),
    ...prussianLine(trim.map(([x, z]) => p(x, s * 1.295, z))),
    ...[1.82, 2.35].map((z) =>
      box(back + 0.09, y - 0.07, z, 0.22, 0.14, 0.035, black),
    ),
  ];
}
export function erfurtBunker(rear: number) {
  return t11Part('coal-bunker', [
    ...sides.flatMap((s) => bunkerPanel(s, rear)),
    box(back, -1.23, 1.72, 0.065, 2.46, 0.98, green),
    ...extrude([...corner(0), [back + 0.16, 1.72]], -1.23, 2.46, green),
    box(back + 0.16, -1.23, 1.56, rear - back - 0.16, 2.46, 0.16, green),
    box(
      back + 0.065,
      -1.23,
      2.58,
      rear - back - 0.065,
      2.46,
      0.04,
      0x30352b,
      'coal',
    ),
    box(back - 0.16, -0.52, 2.39, 0.16, 1.04, 0.045, black),
  ]);
}
function pistonGuard(y: number) {
  const axis = (x: number) => p(x, y, 0.88);
  return [
    tube(axis(4.84), axis(4.98), 0.19, black),
    tube(axis(4.98), axis(5.07), 0.132, black),
    tube(axis(5.07), axis(5.42), 0.077, black),
    tube(axis(5.42), axis(5.47), 0.09, black),
    tube(p(4.84, y, 1.34), p(5.08, y, 1.34), 0.072, black),
    tube(p(5.08, y, 1.34), p(5.25, y, 1.34), 0.045, steel),
  ];
}
export function smokeboxCladding(
  s: number,
  start = 3.91,
  end = 4.79,
  bottom = 1.53,
) {
  const section = (x: number) => {
    const points = [
      p(x, s * 0.53, 2.38),
      p(x, s * 0.81, 2.38),
      p(x, s * 1.34, bottom),
      p(x, s * 0.53, bottom),
    ];
    return s < 0 ? points.reverse() : points;
  };
  const rear = section(start);
  const front = section(end);
  return [
    surface(rear, black),
    surface([...front].reverse(), black),
    ...rear.map((v, i) => {
      const next = (i + 1) % rear.length;
      return surface([v, front[i], front[next], rear[next]], black);
    }),
  ];
}
export function erfurtCylinders(s: number) {
  const y = s * 1.14;
  return t11Part('cylinder:' + s, [
    tube(p(3.79, y, 0.88), p(4.79, y, 0.88), 0.466, green),
    box(3.79, y - 0.36, 0.97, 1, 0.72, 0.56, green),
    ...[3.74, 4.79].flatMap((x) => [
      tube(p(x, y, 0.88), p(x + 0.05, y, 0.88), 0.48, black),
      tube(p(x, y, 1.34), p(x + 0.05, y, 1.34), 0.19, black),
    ]),
    tube(p(4.26, y, 1.11), p(4.26, s * 1.585, 1.11), 0.144, greenLight),
    tube(p(4.26, s * 1.585, 1.11), p(4.26, s * 1.604, 1.11), 0.105, black),
    ...pistonGuard(y),
    ...smokeboxCladding(s),
    ...[3.97, 4.72].map((x) =>
      tube(p(x, y, 1.53), p(x, y, 1.66), 0.026, black),
    ),
  ]);
}
