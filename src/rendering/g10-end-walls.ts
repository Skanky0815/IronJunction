import { point } from './modular/assembly';
import { g10RoofZ } from './g10-roof';
import { box, surface } from './platform-primitives';

export function g10EndWall(end: number, cab: boolean) {
  const cut = end > 0 && cab;
  return [
    ...wallPanels(end, cut),
    ...roofClosures(end, cut),
    ...[-1.28, 0, 1.28].map((y) =>
      box(
        end * 4.09 - 0.026,
        y - 0.033,
        1.23,
        0.052,
        0.066,
        cut && y === 0 ? 0.87 : 2.08,
        0x42483a,
      ),
    ),
  ];
}
function wallPanels(end: number, cut: boolean) {
  const fields = cut
    ? [
        [-1.34, 0.6, 3.34],
        [0.74, 0.6, 3.34],
        [-0.74, 1.48, 2.1],
      ]
    : [[-1.34, 2.68, 3.34]];
  return fields.flatMap(([y, w, top]) => [
    box(
      end * 4.03 - 0.035,
      y,
      1.31,
      0.07,
      w,
      top - 1.31,
      0x694331,
      'wagonWood',
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const z = 1.32 + i * 0.162,
        h = Math.max(0, Math.min(0.15, top - z));
      return h > 0
        ? [box(end * 4.03 - 0.045, y, z, 0.09, w, h, 0x925745, 'wagonWood')]
        : [];
    }).flat(),
  ]);
}
function roofClosures(end: number, cut: boolean) {
  return (
    cut
      ? [
          [-1.37, -0.74],
          [0.74, 1.37],
        ]
      : [[-1.37, 1.37]]
  ).map(([a, b]) =>
    surface(
      [
        point(end * 4.03, a, 3.24),
        point(end * 4.03, b, 3.24),
        ...Array.from({ length: 17 }, (_, i) => {
          const y = b - (i * (b - a)) / 16;
          return point(end * 4.03, y, g10RoofZ(y));
        }),
      ],
      0x86523e,
      'wagonWood',
    ),
  );
}
