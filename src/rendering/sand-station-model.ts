import { SAND_REACH } from '../simulation/sand-service';
import { point } from './modular/assembly';
import { tube, box, surface } from './platform-primitives';
const iron = 0x48554e,
  trim = 0x89765a,
  brick = 0xa0654b,
  stone = 0x908679;
const at = point;
export const SAND_SPOUT = 5.45;
function sandHouse() {
  return [
    box(1, -2.05, 0, 4.4, 3.55, 0.42, stone, 'stone'),
    box(1, -2.05, 0.42, 4.4, 3.55, 2.52, brick, 'brick'),
    box(1.46, 1.49, 0.37, 1.38, 0.12, 2.17, trim, 'timber'),
    box(1.55, 1.61, 0.39, 1.2, 0.05, 2.03, iron, 'platformGreenWood'),
    ...[0.76, 2.1].map((z) =>
      box(1.56, 1.66, z, 1.16, 0.035, 0.07, 0x353931, 'iron'),
    ),
    box(3.43, 1.5, 1.08, 1.32, 0.08, 1.18, 0x63543b, 'timber'),
    box(3.51, 1.58, 1.16, 1.16, 0.04, 1.02, 0x788783, 'windowGlass'),
    box(3.35, 1.51, 1.02, 1.46, 0.18, 0.08, stone, 'stone'),
    box(4.09, 1.62, 1.16, 0.05, 0.045, 1.02, trim),
    box(3.51, 1.62, 1.8, 1.16, 0.045, 0.05, trim),
    ...roof(),
    box(4.56, -1.34, 3.08, 0.53, 0.53, 1.7, brick, 'brick'),
    box(4.5, -1.4, 4.78, 0.65, 0.65, 0.16, 0x764936, 'brick'),
    box(4.64, -1.26, 4.94, 0.37, 0.37, 0.025, 0x27241f),
  ];
}
function roof() {
  return [-1, 1].flatMap((s) => {
    const y = -0.275 + s * 2.08;
    return [
      surface(
        [
          at(0.7, y, 2.9),
          at(5.7, y, 2.9),
          at(5.7, -0.275, 4),
          at(0.7, -0.275, 4),
        ],
        0x655e54,
        'hutRoof',
      ),
      box(0.72, y - 0.045, 2.78, 4.96, 0.09, 0.14, trim, 'timber'),
      surface(
        [
          at(3.2 + s * 2.2, -2.05, 2.94),
          at(3.2 + s * 2.2, 1.5, 2.94),
          at(3.2 + s * 2.2, -0.275, 4),
        ],
        trim,
        'timber',
      ),
    ];
  });
}
function towerLeg(x: number, y: number) {
  return [
    box(x - 0.17, y - 0.17, 0, 0.34, 0.34, 0.32, stone, 'stone'),
    box(x - 0.07, y - 0.07, 0.32, 0.14, 0.14, 5.72, iron, 'iron'),
    tube(at(x, y, 0.4), at(-x, y, 3.25), 0.035, iron),
    tube(at(x, y, 3.25), at(x, -y, 5.9), 0.035, iron),
  ];
}
function frame() {
  return [-1, 1].flatMap((s) => [
    ...[-1, 1].flatMap((t) => towerLeg(s * 0.68, t * 0.68)),
    tube(at(s * 0.27, -0.91, 0.23), at(s * 0.27, -0.91, 6.52), 0.03, iron),
  ]);
}
function cap() {
  const p = (j: number) =>
    at(
      Math.cos((j * Math.PI) / 8) * 0.9,
      Math.sin((j * Math.PI) / 8) * 0.9,
      7.55,
    );
  return Array.from({ length: 16 }, (_, i) =>
    surface([p(i), p(i + 1), at(0, 0, 8)], 0x625e54, 'iron'),
  );
}
function hopper() {
  const ring = (z: number, r: number) =>
    tube(at(0, 0, z), at(0, 0, z + 0.07), r, 0x303d38, 'iron');
  return [
    ...frame(),
    ...Array.from({ length: 20 }, (_, i) =>
      tube(
        at(-0.27, -0.91, 0.4 + i * 0.3),
        at(0.27, -0.91, 0.4 + i * 0.3),
        0.02,
        trim,
      ),
    ),
    box(-0.93, -1.04, 5.93, 1.86, 1.97, 0.11, trim, 'timber'),
    tube(at(0, 0, 6.04), at(0, 0, 7.53), 0.77, iron, 'iron'),
    ring(6.07, 0.79),
    ring(6.78, 0.79),
    ring(7.48, 0.82),
    ...cap(),
    tube(at(0, 0, 5), at(0, 0, 6), 0.17, 0x414038, 'iron'),
    tube(at(0, 0, 5.87), at(0, SAND_REACH, SAND_SPOUT), 0.115, iron, 'iron'),
    tube(at(0, 0.68, 4.56), at(0, 2.99, 5.5), 0.055, iron),
    tube(
      at(0, SAND_REACH, SAND_SPOUT - 0.2),
      at(0, SAND_REACH, SAND_SPOUT + 0.09),
      0.15,
      0x4b4336,
    ),
  ];
}
export function sandStationParts(angle = 0) {
  return [sandHouse(), hopper()].map((shapes, i) => ({
    id: i ? 'sand:hopper' : 'sand:kiln',
    origin: point(),
    position: point(),
    angle,
    shapes,
    anchors: { outlet: point(0, SAND_REACH, SAND_SPOUT) },
  }));
}
