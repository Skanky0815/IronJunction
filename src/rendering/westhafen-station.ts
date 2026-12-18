import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { stationParts, type StationVariant } from './station-model';
import { stationWindow } from './station-windows';

const iron = 0x354c48,
  trim = 0xd4c19b,
  slate = 0x505c62,
  brick = 0xa6644b;
const part = (
  id: string,
  shapes: Part['shapes'],
  x = 0,
  y = 0,
  yaw = 0,
): Part => ({ id, origin: point(x, y), shapes, yaw });

function building(
  id: string,
  kind: StationVariant,
  x: number,
  y: number,
  yaw = 0,
) {
  return stationParts(kind).map((p) => ({
    ...p,
    id: id + ':' + p.id,
    parent: p.parent ? id + ':' + p.parent : undefined,
    origin: p.parent ? p.origin : point(x, y),
    yaw: p.parent ? p.yaw : yaw,
  }));
}

function clock() {
  const axis = (y: number) => point(0, y, 10.35);
  const hand = (a: number, r: number) =>
    point(Math.sin(a) * r, 0.28, 10.35 + Math.cos(a) * r);
  return [
    tube(axis(0), axis(0.18), 1.18, iron, 'platformIron'),
    tube(axis(0.18), axis(0.23), 1.03, 0xf4e7c7, 'stationPaint'),
    ...Array.from({ length: 12 }, (_, i) =>
      tube(
        hand((i * Math.PI) / 6, 0.83),
        hand((i * Math.PI) / 6, 0.97),
        0.042,
        iron,
      ),
    ),
    tube(axis(0.28), hand(-1.04, 0.59), 0.061, iron),
    tube(axis(0.28), hand(1.05, 0.82), 0.042, iron),
  ];
}

function hallRoof() {
  return [-1, 1].flatMap((s) => [
    surface(
      [
        point(-6.5, s * 5.5, 9),
        point(6.5, s * 5.5, 9),
        point(0, s * 5.5, 13.3),
      ],
      brick,
      'hutBrick',
    ),
    surface(
      [
        point(0, -6, 13.4),
        point(0, 6, 13.4),
        point(7 * s, 6, 8.8),
        point(7 * s, -6, 8.8),
      ],
      slate,
      'stationSlate',
    ),
    ...gableTrim(s),
  ]);
}

function entrance() {
  return [
    ...clock(),
    box(-6.65, 0, 8.6, 13.3, 0.23, 0.31, trim, 'stationPaint'),
    box(-5.4, 0, 3.8, 10.8, 0.18, 0.39, trim, 'stationPaint'),
    box(-5.6, 0, 0, 11.2, 1.1, 0.18, 0xa99e8d, 'platformStone'),
    box(-5.6, 0, 0.18, 11.2, 0.63, 0.18, 0xc0ad8e, 'platformStone'),
    ...[-6, -2, 2, 6].map((x) =>
      box(x - 0.21, 0, 0.36, 0.42, 0.19, 8.24, brick, 'hutBrick'),
    ),
  ];
}

function canopy() {
  return [
    surface(
      [
        point(-6, 0, 3.65),
        point(6, 0, 3.65),
        point(6, 4.2, 3.28),
        point(-6, 4.2, 3.28),
      ],
      slate,
      'stationSlate',
    ),
    box(-6, 4.05, 3.09, 12, 0.15, 0.2, iron, 'platformIron'),
    box(-3.2, 4.2, 3.04, 6.4, 0.12, 0.88, trim, 'stationPaint'),
    box(-3.12, 4.32, 3.12, 6.24, 0.04, 0.72, iron, 'platformIron'),
    ...[-5.7, -2, 2, 5.7].flatMap((x) => [
      tube(point(x, 4), point(x, 4, 3.26), 0.087, iron, 'platformIron'),
      tube(point(x, 4, 2.4), point(x, 3, 3.33), 0.064, iron, 'platformIron'),
      box(x - 0.18, 3.82, 0, 0.36, 0.36, 0.41, 0x928775, 'platformStone'),
    ]),
  ];
}

function hallFace(side: number) {
  return [
    part(
      'portal' + side,
      [...entrance(), ...(side < 0 ? canopy() : [])],
      0,
      side * 5.5,
      side < 0 ? Math.PI : 0,
    ),
    ...[-4, 0, 4].map((x) =>
      part(
        'bay' + side + ':' + x,
        [
          ...stationWindow(2.35, 0.36, true, 2.65),
          ...stationWindow(2.62, 4.66, false, 3.24),
        ],
        x,
        side * 5.51,
        side < 0 ? Math.PI : 0,
      ),
    ),
  ];
}

function passage() {
  return [
    box(-2.2, 5.5, 6.1, 4.4, 27, 0.33, iron, 'platformIron'),
    box(-2.27, 5.5, 8.96, 4.54, 27, 0.16, slate, 'stationSlate'),
    ...[-1, 1].flatMap((s) => [
      ...passageWall(s),
      ...Array.from({ length: 14 }, (_, i) => i)
        .filter((i) => s < 0 || ![5, 10, 11].includes(i))
        .map((i) =>
          box(
            s * 2 - 0.11,
            5.5 + 2 * i,
            7.11,
            0.22,
            0.1,
            1.85,
            iron,
            'platformIron',
          ),
        ),
      ...braces(s),
    ]),
  ];
}

export function terminusParts(): Part[] {
  return [
    part('hall', [
      box(-6.5, -5.5, 0, 13, 11, 9, brick, 'hutBrick'),
      ...hallRoof(),
      tube(point(0, -6, 13.4), point(0, 6, 13.4), 0.12, slate, 'stationSlate'),
    ]),
    ...hallFace(-1),
    ...hallFace(1),
    ...[-1, 1].flatMap((s) => [
      ...building('wing' + s, 'wing', s * 9.5, 0),
      ...building('outer' + s, 'wing', s * 15.5, 0),
      ...building('tower' + s, 'tower', s * 22, 0),
      ...building('annex' + s, 'annex', 0, 36 + s * 5.5, -Math.PI / 2),
    ]),
    { ...part('gallery', passage()), origin: point(0, 0, -0.6) },
    ...building('head', 'tower', 0, 36, -Math.PI / 2),
  ];
}

function braces(s: number) {
  return [0, 1, 2, 3, 4, 5]
    .filter((i) => s < 0 || ![1, 2, 4, 5].includes(i))
    .map((i) =>
      tube(
        point(s * 2.15, 5.6 + 4 * i, i % 2 ? 7.1 : 8.94),
        point(s * 2.15, 9.6 + 4 * i, i % 2 ? 8.94 : 7.1),
        0.064,
        iron,
        'platformIron',
      ),
    );
}

function gableTrim(s: number) {
  return [-1, 1].map((end) =>
    tube(
      point(0, 5.93 * s, 13.36),
      point(end * 6.98, 5.93 * s, 8.8),
      0.12,
      trim,
      'stationPaint',
    ),
  );
}

function passageWall(s: number) {
  return (
    s < 0
      ? [[5.5, 27]]
      : [
          [5.5, 8.1],
          [16.3, 8.9],
          [27.9, 4.6],
        ]
  ).flatMap(([y, length]) => [
    box(s * 2 - 0.06, y, 6.43, 0.12, length, 2.53, 0x90a7a5, 'windowGlass'),
    box(s * 2 - 0.12, y, 6.43, 0.24, length, 0.68, iron, 'platformIron'),
  ]);
}
