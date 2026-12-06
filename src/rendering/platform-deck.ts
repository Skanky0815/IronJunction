import { platformWaitingAnchors } from './platform-waiting-layout';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';

export const PLATFORM_HEIGHT = 0.38;
export const PLATFORM_WIDTH = 4;
export const PLATFORM_SEGMENT = 10;
export const PLATFORM_RAMP = 4;
const STONE = 0xb9b39d;
const WEATHERED = 'platformWeatheredWood';
const TIMBER_INNER = 1.865;

export function deckPart(paved: boolean): Part {
  return {
    id: 'deck',
    origin: point(),
    anchors: {
      start: point(-5, 0, PLATFORM_HEIGHT),
      end: point(5, 0, PLATFORM_HEIGHT),
      surface: point(0, 0, PLATFORM_HEIGHT),
      ...platformWaitingAnchors(
        PLATFORM_HEIGHT,
        PLATFORM_WIDTH,
        PLATFORM_SEGMENT,
      ),
    },
    shapes: [
      deckBody(paved),
      deckSurface(paved),
      ...(paved ? [...edgeStones(-1.85), ...edgeStones(1.85)] : timberEdges()),
    ],
  };
}

function deckBody(paved: boolean) {
  const width = paved ? PLATFORM_WIDTH : TIMBER_INNER * 2;
  return box(
    -5,
    -width / 2,
    0,
    10,
    width,
    0.3,
    0x9d947e,
    paved ? 'platformStone' : 'platformGravel',
  );
}
function deckSurface(paved: boolean) {
  const width = paved ? 3.4 : 3.7;
  return box(
    -5,
    -width / 2,
    0.3,
    10,
    width,
    0.08,
    paved ? 0xaaa99a : 0xbeb08e,
    paved ? 'paving' : 'platformGravel',
  );
}
function timberEdges() {
  return [-1.925, 1.925].flatMap((y) => [
    ...Array.from({ length: 4 }, (_, i) =>
      timberSection(-5 + i * 2.5, y),
    ).flat(),
    ...Array.from({ length: 5 }, (_, i) =>
      retainingPost(-5 + i * 2.5, y),
    ).flat(),
  ]);
}
function timberSection(x: number, y: number) {
  return [
    ...[0.07, 0.205].map((z) =>
      box(x + 0.012, y - 0.06, z, 2.476, 0.12, 0.125, 0x827b6e, WEATHERED),
    ),
    box(x + 0.012, y - 0.06, 0.33, 2.476, 0.12, 0.05, 0x958c7c, WEATHERED),
  ];
}
export function retainingPost(x: number, y: number, height = 0.38) {
  const left = Math.max(-5, x - 0.07);
  const right = Math.min(5, x + 0.07);
  const web = Math.max(-5, x - 0.007);
  return [
    ...[-0.075, 0.06].map((offset) =>
      box(
        left,
        y + offset,
        0,
        right - left,
        0.015,
        height,
        0x4a4b43,
        'platformIron',
      ),
    ),
    box(
      web,
      y - 0.06,
      0,
      Math.min(5, x + 0.007) - web,
      0.12,
      height,
      0x41443e,
      'platformIron',
    ),
  ];
}

function edgeStones(y: number) {
  return Array.from({ length: 10 }, (_, i) =>
    box(
      -5 + i + 0.008,
      y - 0.15,
      0.3,
      0.984,
      0.3,
      0.08,
      STONE,
      'platformStone',
    ),
  );
}

export function rampPart(): Part {
  const a = point(-2, -2),
    b = point(-2, 2);
  const c = point(2, 2, PLATFORM_HEIGHT),
    d = point(2, -2, PLATFORM_HEIGHT);
  return {
    id: 'ramp',
    origin: point(),
    anchors: { start: point(-2), end: point(2, 0, PLATFORM_HEIGHT) },
    shapes: rampShapes(a, b, c, d),
  };
}
function rampShapes(
  a: ReturnType<typeof point>,
  b: ReturnType<typeof point>,
  c: ReturnType<typeof point>,
  d: ReturnType<typeof point>,
) {
  return [
    rampStrip(-1.85, 3.7, false),
    surface([a, point(2, -2), d], 0x827b6e, WEATHERED),
    surface([b, c, point(2, 2)], 0x827b6e, WEATHERED),
    surface([point(2, -2), point(2, 2), c, d], 0xbeb08e, 'platformGravel'),
    ...[-2, 1.85].map((y) => rampStrip(y, 0.15, true)),
  ];
}
function rampStrip(y: number, width: number, timber: boolean) {
  return surface(
    [
      point(-2, y),
      point(2, y, PLATFORM_HEIGHT),
      point(2, y + width, PLATFORM_HEIGHT),
      point(-2, y + width),
    ],
    timber ? 0x958c7c : 0xbeb08e,
    timber ? WEATHERED : 'platformGravel',
  );
}
