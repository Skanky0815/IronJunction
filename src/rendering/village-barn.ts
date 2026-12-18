import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { workerHouseRoof } from './worker-house-roof';
import { WORKER_HOUSE as H, houseWidth } from './worker-house-layout';

const x = houseWidth(2) / 2,
  y = H.depth / 2;
const board = 0x836142;
const frame = 0x523e2f;
const wood = 'platformWeatheredWood';

function gable(s: number) {
  const at = (u: number, z: number) => point(s * x, u, z);
  return [
    surface(
      [at(-y, H.eave), at(y, H.eave), at(0, H.eave + H.rise)],
      board,
      wood,
    ),
    box(s * x - 0.065, -y, H.eave - 0.1, 0.13, 2 * y, 0.2, frame, wood),
    box(s * x - 0.07, -0.65, 4.02, 0.14, 1.3, 1.23, frame, wood),
    ...[-1, 1].map((t) =>
      box(s * x - 0.09, t * 0.29 - 0.27, 4.1, 0.18, 0.54, 1.05, board, wood),
    ),
    ...[-2, 0, 2].map((u) =>
      box(
        s * x - 0.065,
        u - 0.09,
        H.base,
        0.13,
        0.18,
        H.eave - H.base,
        frame,
        wood,
      ),
    ),
  ];
}
function door(s: number) {
  const edge = s < 0 ? -1.8 : 0.02;
  return [
    box(edge, y + 0.03, 0.04, 1.78, 0.11, 3.18, 0x765034, wood),
    ...[0.34, 2.81].flatMap((z) => [
      box(edge, y + 0.14, z, 1.78, 0.06, 0.16, frame, wood),
      box(
        s < 0 ? -1.87 : 1.04,
        y + 0.2,
        z + 0.04,
        0.83,
        0.035,
        0.08,
        0x393735,
        'platformIron',
      ),
    ]),
    tube(
      point(s * 1.72, y + 0.16, 0.49),
      point(s * 0.09, y + 0.16, 2.81),
      0.075,
      frame,
      wood,
    ),
  ];
}
function vent(s: number) {
  return [
    box(s * 3.86 - 0.61, y, 1.9, 1.22, 0.055, 0.72, 0x342c21),
    ...[-2, -1, 0, 1, 2].map((i) =>
      box(
        s * 3.86 + i * 0.24 - 0.065,
        y + 0.055,
        1.89,
        0.13,
        0.06,
        0.74,
        board,
        wood,
      ),
    ),
  ];
}
export function barnParts(): Part[] {
  return [
    {
      id: 'house',
      origin: point(),
      anchors: { entrance: point(0, y), ridge: point(0, 0, H.eave + H.rise) },
      shapes: [
        box(-x, -y, 0, 2 * x, 2 * y, H.base, 0xa46747, 'hutBrick'),
        box(-x, -y, H.base, 2 * x, 2 * y, H.eave - H.base, board, wood),
        ...[-1, 1].flatMap(gable),
        ...[-1, 1].flatMap(door),
        ...[-1, 1].flatMap(vent),
        ...[-x, -1.92, 1.92, x].map((u) =>
          box(u - 0.1, y - 0.06, 0, 0.2, 0.24, H.eave, frame, wood),
        ),
        box(-x, y, 3.25, 2 * x, 0.18, 0.21, frame, wood),
      ],
    },
    ...workerHouseRoof(2).filter((p) => !p.id.startsWith('house:chimney:')),
  ];
}
