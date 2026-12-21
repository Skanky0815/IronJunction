export const starts = [464, 495, 531, 563];
export const base = 6.035;
export const rows = [
  [8, 9.8, 7.8],
  [9.6, 7.6, 8.4],
  [7.6, 8.8, 9.2],
  [9, 8.8, 7.8],
];

export const blocks = [-87, -15, 57, 129, 201, 273, 345, -159, 417, 489];
export const streets = [-195, -123, -51, 21, 93, 165, 237, 309, 381, 453, 525];
export const shops = [
  'APOTHEKE',
  'HOTEL ZUR POST',
  'CAFÉ WESTHAFEN',
  'BUCHHANDLUNG',
  'BÄCKEREI',
  'KOLONIALWAREN',
  'SCHNEIDEREI',
  'KAFFEE & TEE',
  'UHRMACHER',
  'ZUM ANKER',
  'DROGERIE',
  'FLEISCHEREI',
];

export const squareTrees = [
  ...[-114, -105, -96, -85].map((x, i) => ({ x: x + 2, y: 32 - (i % 2) })),
  ...blocks.flatMap((x) => [-19, 0, 19].map((dx) => ({ x: x + dx, y: -80.8 }))),
  ...[-35, -29, -1, 5].map((x) => ({ x, y: -36 })),
  ...[
    -181, -158, -135, -115, -100, -86, -70, 38, 77, 118, 153, 181, 212, 260,
    288, 329, 369,
  ].map((x) => ({ x, y: -26 })),
  ...Array.from({ length: 27 }, (_, i) => ({
    x: 31 + 16 * i,
    y: -10.5 + Math.sin(i) * 0.8,
  })),
  ...Array.from({ length: 36 }, (_, i) => ({
    x: -190 + i * 16 + 3 * Math.sin(i),
    y: -114 + 5 * Math.cos(i),
  })),
];

export const stationRows = [
  ...blocks.flatMap((x, i) => [
    { x, y: -57.5, index: i, back: false },
    { x, y: -77.5, index: i + 2, back: true },
    { x, y: -93.5, index: i + 4, back: false },
    ...(i >= 2 ? [{ x, y: -41, index: i + 5, back: true }] : []),
  ]),
  { x: 561, y: -66, index: 12, back: false },
  { x: 561, y: -93.5, index: 13, back: false },
];
