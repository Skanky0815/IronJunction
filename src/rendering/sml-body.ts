import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { smlPart, smlDeck, smlLength } from './sml-spec';
import { wagonInteriorPlank } from './wagon-interior-style';

export function smlBody(cab = false) {
  const { rear, front } = smlDeck(cab);
  const stakes = Array.from(
    { length: 7 },
    (_, i) => rear + 0.35 + ((front - rear - 0.7) * i) / 6,
  );
  const ends = [rear + 0.06, front - 0.06];
  return [
    floor(rear, smlLength(cab) / 2 - 0.65),
    ...[-1, 1].flatMap((side) =>
      stakes.map((x, i) => stake(x, side * 1.29, 'side:' + side + ':' + i)),
    ),
    ...ends.flatMap((end) =>
      [-0.67, 0.67].map((y, i) => stake(end, y, 'end:' + end + ':' + i)),
    ),
    ...ends.map((end) => smlPart('end-wall:' + end, endWall(end), point(end))),
    sideFittings(stakes),
  ];
}
function floor(rear: number, front: number) {
  const count = Math.ceil((front - rear) / 0.23);
  const pitch = (front - rear) / count;
  return smlPart(
    'floor',
    Array.from({ length: count }, (_, i) =>
      [
        [-1.3, 0.425],
        [-0.875, 1.75],
        [0.875, 0.425],
      ].map(([y, width]) =>
        wagonInteriorPlank(
          box(
            rear + i * pitch,
            y,
            1.23,
            pitch - 0.006,
            width,
            0.065,
            0x8c8067,
            'platformWood',
          ),
          'zMax',
        ),
      ),
    ).flat(),
  );
}
function sideFittings(stakes: number[]) {
  return smlPart(
    'side-fittings',
    [-1, 1].flatMap((side) =>
      stakes.flatMap((x) => [
        box(x - 0.095, side * 1.3 - 0.065, 0.99, 0.19, 0.13, 0.35, 0x434a3e),
        tube(
          point(x, side * 1.34, 1.1),
          point(x, side * 1.38, 1.1),
          0.035,
          0x626655,
        ),
      ]),
    ),
  );
}
function stake(x: number, y: number, id: string) {
  return smlPart(
    'stake:' + id,
    [
      box(-0.055, -0.055, 1.25, 0.11, 0.11, 1.48, 0x7d6950, 'wagonCabWood'),
      box(-0.064, -0.064, 1.28, 0.128, 0.128, 0.12, 0x454c3f),
      box(-0.061, -0.061, 2.65, 0.122, 0.122, 0.08, 0x4b5143),
    ],
    point(x, y),
  );
}
function endWall(end: number) {
  return [
    ...[0, 1, 2].map((i) =>
      wagonInteriorPlank(
        box(
          -0.045,
          -1.29,
          1.3 + i * 0.13,
          0.09,
          2.58,
          0.124,
          0x80563f,
          'wagonWood',
        ),
        end < 0 ? 'xMax' : 'xMin',
      ),
    ),
    ...[-1.12, 0, 1.12].map((y) =>
      box(-0.059, y - 0.035, 1.26, 0.118, 0.07, 0.44, 0x434a3d),
    ),
  ];
}
