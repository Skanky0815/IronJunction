import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { lampPart } from './platform-furniture';
import { placedStationPerson } from './station-people-model';

const iron = 0x354c48,
  stone = 0xada18d,
  brass = 0xb09959;
const deck = 0.43;
function tap() {
  return [
    box(-0.31, -0.28, 0, 0.62, 0.56, 0.14, stone, 'platformStone'),
    tube(point(0, 0, 0.14), point(0, 0, 1.26), 0.076, iron, 'platformIron'),
    tube(point(0, 0, 1.19), point(0.37, 0, 1.19), 0.042, brass, 'platformIron'),
    tube(
      point(0.34, 0, 1.19),
      point(0.34, 0, 1.04),
      0.042,
      brass,
      'platformIron',
    ),
    tube(
      point(-0.15, 0, 1.31),
      point(0.15, 0, 1.31),
      0.028,
      iron,
      'platformIron',
    ),
    tube(point(0, 0, 1.24), point(0, 0, 1.31), 0.035, brass, 'platformIron'),
    ...[0, 1, 2].flatMap(hose),
    ...pail(),
  ];
}
function pail() {
  return [
    tube(
      point(0.38, 0, 0),
      point(0.38, 0, 0.35),
      0.16,
      0x848682,
      'platformIron',
    ),
    tube(point(0.38, 0, 0.35), point(0.38, 0, 0.36), 0.135, 0x37484b),
  ];
}
function hose(i: number) {
  const at = (a: number) =>
    point(-0.82 + 0.4 * Math.cos(a), 0.4 * Math.sin(a), 0.03 + i * 0.055);
  return Array.from({ length: 14 }, (_, j) =>
    tube(at((j * Math.PI) / 7), at(((j + 1) * Math.PI) / 7), 0.028, 0x353931),
  );
}

function serviceWalk(y: number): Part[] {
  const id = 'wash:' + y;
  return [
    walkDeck(id, y),
    ...[-17, -5, 9, 18].map((x) => ({
      id: id + ':tap:' + x,
      origin: point(x, y + 0.35, deck),
      shapes: tap(),
    })),
    ...[-23, 0, 23].map((x) => ({
      ...lampPart(false),
      id: id + ':lamp:' + x,
      origin: point(x, y - 0.43, deck),
    })),
    ...[-21, 3, 13].flatMap((x, i) =>
      placedStationPerson(
        'worker',
        point(x + (y > 0 ? 2 : 0), y, deck),
        i % 2 ? Math.PI : 0.22,
      ).map((p) => ({
        id: id + ':worker:' + i + ':' + p.id,
        origin: p.position,
        yaw: p.angle,
        shapes: p.shapes,
      })),
    ),
  ];
}
export function washingParts(): Part[] {
  return [...[-3, 3].flatMap(serviceWalk), ...washCourt()];
}

function walkDeck(id: string, y: number): Part {
  const edge = (s: number) =>
    box(-25, s * 0.9 - 0.1, deck, 50, 0.2, 0.035, 0xd1bb93, 'platformStone');
  const step = (s: number) =>
    box(s * 25.25 - 0.25, -0.9, 0, 0.5, 1.8, 0.22, stone, 'platformStone');
  return {
    id,
    origin: point(0, y),
    shapes: [
      box(-25, -1, 0, 50, 2, deck, stone, 'paving'),
      ...[-1, 1].map(edge),
      ...[-1, 1].map(step),
    ],
  };
}

function courtLinks() {
  return [-3, 3].flatMap((y) => [
    box(25, y - 0.8, 0, 12.5, 1.6, deck, stone, 'paving'),
    box(25, y - 0.82, deck, 12.5, 0.1, 0.025, 0xd1bb93, 'platformStone'),
    box(25, y + 0.72, deck, 12.5, 0.1, 0.025, 0xd1bb93, 'platformStone'),
  ]);
}
function washCourt(): Part[] {
  return [
    {
      id: 'wash-court',
      origin: point(),
      shapes: [
        ...courtLinks(),
        box(37.5, -5.7, 0, 1.75, 11.4, deck, stone, 'paving'),
        box(37.5, 5.7, 0, 5.7, 2.95, deck, stone, 'paving'),
        box(39.25, 5.23, 0, 4, 0.47, deck, stone, 'paving'),
        ...laundryCart(40.9, 6.65),
      ],
    },
    {
      ...lampPart(false),
      id: 'wash-court-light',
      origin: point(42.85, 7.6, deck),
    },
    ...placedStationPerson('worker', point(38.45, 1.85, deck), 0.38).map(
      (p) => ({
        id: 'wash-court:' + p.id,
        origin: p.position,
        yaw: p.angle,
        shapes: p.shapes,
      }),
    ),
  ];
}
function laundryCart(x: number, y: number) {
  return [
    box(x - 0.82, y - 0.42, 0.92, 1.64, 0.84, 0.13, iron, 'platformIron'),
    ...[-1, 1].flatMap((s) => [
      cartBoard(x - 0.82, y + s * 0.39 - 0.04, 1.64, 0.08),
      cartBoard(x + s * 0.78 - 0.04, y - 0.36, 0.08, 0.72),
      ...[-0.53, 0.53].map((dx) =>
        tube(
          point(x + dx, y + s * 0.4, 0.7),
          point(x + dx, y + s * 0.5, 0.7),
          0.27,
          iron,
          'platformIron',
        ),
      ),
    ]),
    ...[-0.5, 0, 0.5].map((dx) =>
      box(
        x + dx - 0.22,
        y - 0.32,
        1.43,
        0.44,
        0.64,
        0.26 + dx * 0.17,
        0xe9e0ca,
        'stationPaint',
      ),
    ),
  ];
}

function cartBoard(x: number, y: number, w: number, d: number) {
  return box(x, y, 1.04, w, d, 0.51, 0x896545, 'platformWood');
}
