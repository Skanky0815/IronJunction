import { point } from './modular/assembly';
import type { MaterialKind, Part } from './modular/assembly';
import { surface } from './platform-primitives';
import { retainingPost } from './platform-deck';

export const ACCESS_HEIGHT = 0.06;
const ZONES = [
  [-5, -1],
  [-1, 1],
  [1, 5],
];
export const accessHeight = (x: number) =>
  ACCESS_HEIGHT + Math.max(0, Math.abs(x) - 1) * 0.08;

export function accessDeckPart(paved: boolean): Part {
  return {
    id: 'deck-access',
    origin: point(),
    anchors: {
      start: point(-5, 0, 0.38),
      end: point(5, 0, 0.38),
      surface: point(0, 0, ACCESS_HEIGHT),
      crossing: point(0, 0, ACCESS_HEIGHT),
    },
    shapes: [
      ...ZONES.flatMap(([a, b]) => accessSection(a, b, paved)),
      ...(paved ? stoneCaps() : woodCaps()),
      ...(paved
        ? []
        : [-1.925, 1.925].flatMap((y) =>
            [-5, -2.5, 0, 2.5, 5].flatMap((x) =>
              retainingPost(x, y, accessHeight(x)),
            ),
          )),
    ],
  };
}
function accessSection(a: number, b: number, paved: boolean) {
  const width = paved ? 1.7 : 1.85;
  const rows = paved
    ? [[0, 1]]
    : [
        [0, 0.32],
        [0.35, 0.66],
        [0.69, 1],
      ];
  return [
    topStrip(a, b, -width, width, paved ? 'paving' : 'platformGravel'),
    ...[-2, 2].flatMap((y) =>
      rows.map(([low, high]) => sideStrip(a, b, y, low, high, paved)),
    ),
  ];
}
function sideStrip(
  a: number,
  b: number,
  y: number,
  low: number,
  high: number,
  paved: boolean,
) {
  return surface(
    [
      point(a, y, accessHeight(a) * low),
      point(b, y, accessHeight(b) * low),
      point(b, y, accessHeight(b) * high),
      point(a, y, accessHeight(a) * high),
    ],
    paved ? 0xb9b39d : 0x827b6e,
    paved ? 'platformStone' : 'platformWeatheredWood',
  );
}

function topStrip(
  a: number,
  b: number,
  from: number,
  to: number,
  material: MaterialKind,
) {
  return surface(
    [
      point(a, from, accessHeight(a)),
      point(b, from, accessHeight(b)),
      point(b, to, accessHeight(b)),
      point(a, to, accessHeight(a)),
    ],
    material === 'platformWeatheredWood' ? 0x958c7c : 0xbeb08e,
    material,
  );
}
function woodCaps() {
  return ZONES.flatMap(([a, b]) => [
    topStrip(a, b, -2, -1.85, 'platformWeatheredWood'),
    topStrip(a, b, 1.85, 2, 'platformWeatheredWood'),
  ]);
}
function stoneCaps() {
  return Array.from({ length: 10 }, (_, i) =>
    [-2, 1.7].map((y) =>
      topStrip(-5 + i + 0.008, -4 + i - 0.008, y, y + 0.3, 'platformStone'),
    ),
  ).flat();
}
