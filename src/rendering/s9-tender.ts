import { tenderPanel } from './prussian-panel';
import { S9_COAL_BOX, S9_WATER_INLET } from '../shared/s9-geometry';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';

const REAR = -9.95;
const FRONT = S9_COAL_BOX.front;
const HALF = 1.42;
const BOTTOM = 1.0;
const TOP = 2.67;
const COAL_REAR = S9_COAL_BOX.rear;
const COAL_FRONT = S9_COAL_BOX.front;
const COAL_HALF = 1.15;
const COAL_TOP = S9_COAL_BOX.top;
const WALL_TOP = TOP + 0.05;
const DECK = WALL_TOP - 0.12;
export const S9_DECK_Z = DECK;
const COAMING = WALL_TOP - DECK;

export function s9Tender() {
  return [
    s9Part('tender-tank', tank(), 'tender'),
    s9Part('tender-bunker', bunker(), 'tender'),
    s9Part('tender-deck', deck(), 'tender'),
    s9Part('water-lid', waterLid(), 'tender'),
    s9Part('tender-front', frontEnd(), 'tender'),
    s9Part('tender-rear', rearEnd(), 'tender'),
    s9Part('tender-crates', crates(), 'tender'),
    s9Part('tender-rear-platform', rearPlatform(), 'tender'),
    s9Part('tender-rivets', [-1, 1].flatMap(rivets), 'tender'),
    s9Part('tender-steps', [-1, 1].flatMap(steps), 'tender'),
    s9Part('tender-footplate', footplate(), 'tender'),
  ];
}

function tank() {
  const from = REAR - 0.03,
    length = FRONT - REAR + 0.06;
  return [
    ...[-1, 1].flatMap((s) =>
      tenderPanel(
        REAR + 0.12,
        FRONT - 0.12,
        s * (HALF + 0.006),
        BOTTOM + 0.14,
        DECK - 0.12,
      ),
    ),
    box(REAR, -HALF, BOTTOM, FRONT - REAR, HALF * 2, DECK - BOTTOM, S9.green),
    ...[-1, 1].map((s) =>
      box(
        from,
        s * (HALF + 0.005) - 0.025,
        DECK,
        length,
        0.05,
        COAMING,
        S9.green,
      ),
    ),
    ...[from, FRONT - 0.02].map((x) =>
      box(x, -HALF - 0.03, DECK, 0.05, HALF * 2 + 0.06, COAMING, S9.green),
    ),
  ];
}

function bunker() {
  return [
    box(
      COAL_REAR,
      -COAL_HALF,
      DECK,
      COAL_FRONT - COAL_REAR,
      COAL_HALF * 2,
      COAL_TOP - DECK,
      S9.black,
    ),
    ...coalHeap(),
  ];
}

const HEAP = { rows: 10, columns: 6, rise: 0.3 };
function heapPoint(i: number, j: number) {
  const u = i / HEAP.rows,
    v = j / HEAP.columns;
  return point(
    COAL_REAR + u * (COAL_FRONT - COAL_REAR),
    -COAL_HALF + v * COAL_HALF * 2,
    COAL_TOP + HEAP.rise * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
  );
}
function coalHeap() {
  return Array.from({ length: HEAP.rows }, (_, i) =>
    Array.from({ length: HEAP.columns }, (_, j) => {
      const a = heapPoint(i, j),
        b = heapPoint(i + 1, j),
        c = heapPoint(i + 1, j + 1),
        d = heapPoint(i, j + 1);
      return [
        surface([a, b, c], 0x30352b, 'coal'),
        surface([a, c, d], 0x30352b, 'coal'),
      ];
    }).flat(),
  ).flat();
}

function deck() {
  return [
    ...curb(),
    box(COAL_REAR - 0.65, -0.75, DECK, 0.6, 1.5, 0.35, S9.green),
    box(COAL_REAR - 0.67, -0.77, DECK + 0.35, 0.64, 1.54, 0.03, S9.green),
  ];
}

function waterLid() {
  const z = DECK + 0.04,
    hinge = S9_WATER_INLET.x + 0.25;
  const lid = Array.from({ length: 17 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return point(S9_WATER_INLET.x + 0.25 * Math.cos(a), 0.75 * Math.sin(a), z);
  });
  return [
    surface(lid, S9.green),
    tube(point(hinge, -0.2, z), point(hinge, 0.2, z), 0.025, S9.black),
  ];
}

function curb() {
  const ring = (a: number, b: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const t = -Math.PI / 2 + (i * Math.PI) / 12;
      return point(REAR + a * Math.cos(t), b * Math.sin(t), DECK);
    });
  const outer = ring(1.0, 0.95),
    inner = ring(0.96, 0.91),
    up = (p: ReturnType<typeof point>) => ({ ...p, z: p.z + COAMING });
  return outer.slice(1).flatMap((o, k) => {
    const quads = [
      [outer[k], o, up(o), up(outer[k])],
      [inner[k], inner[k + 1], up(inner[k + 1]), up(inner[k])],
      [up(outer[k]), up(o), up(inner[k + 1]), up(inner[k])],
    ];
    return quads.flatMap((q) => [
      surface(q, S9.green),
      surface([...q].reverse(), S9.green),
    ]);
  });
}

function frontEnd() {
  return [
    box(FRONT - 0.02, -0.45, BOTTOM + 0.35, 0.04, 0.9, 1.0, S9.black),
    box(S9.tenderFront - 0.3, -0.45, BOTTOM + 0.02, 0.32, 0.9, 0.045, S9.black),
  ];
}

function rearPlatform() {
  const from = S9.rear + 0.08,
    top = S9.bufferZ + 0.14;
  return [
    {
      ...box(from, -1.35, BOTTOM, REAR - from, 2.7, top - BOTTOM, S9.red),
      faceStyles: { zMax: { color: S9.black } },
    },
    box(S9.rear - 0.08, -1.35, top, REAR - S9.rear + 0.08, 2.7, 0.03, S9.black),
  ];
}

function crates() {
  const [rear, front] = [S9.tenderAxles[2], S9.tenderAxles[3]];
  return [-1, 1].map((s) =>
    box(
      rear - 0.06,
      s > 0 ? 1.05 : -1.35,
      0.72,
      front - rear + 0.12,
      0.3,
      BOTTOM - 0.72,
      S9.red,
    ),
  );
}

function rearEnd() {
  return [
    ...[-1, 1].flatMap(ladder),
    box(REAR - 0.3, -0.6, BOTTOM + 0.2, 0.3, 1.2, 0.38, S9.green),
    box(REAR - 0.32, -0.62, BOTTOM + 0.58, 0.34, 1.24, 0.03, S9.green),
  ];
}

function ladder(s: number) {
  const x = REAR - 0.04,
    low = S9.bufferZ + 0.14,
    rungs = Math.floor((TOP - low) / 0.3);
  return [
    ...[-0.15, 0.15].map((d) =>
      tube(
        point(x, s * 1.1 + d, low),
        point(x, s * 1.1 + d, TOP),
        0.02,
        S9.black,
      ),
    ),
    ...Array.from({ length: rungs }, (_, i) => {
      const z = low + 0.3 * (i + 1);
      return tube(
        point(x, s * 1.1 - 0.15, z),
        point(x, s * 1.1 + 0.15, z),
        0.016,
        S9.black,
      );
    }),
  ];
}

function rivets(s: number) {
  const y = s * (HALF + 0.004);
  const seams = [REAR + 0.1, -8.0, -5.9, -3.8, FRONT - 0.1];
  return seams.flatMap((x) =>
    Array.from({ length: 12 }, (_, i) =>
      tube(
        point(x, y, BOTTOM + 0.14 + i * 0.12),
        point(x, y + s * 0.016, BOTTOM + 0.14 + i * 0.12),
        0.011,
        S9.greenLight,
      ),
    ),
  );
}

function footplate() {
  const from = FRONT - 0.02,
    length = S9.tenderFront - from,
    plate = S9.cabFloorZ - 0.03,
    inner = HALF - 0.18;
  return [
    box(from, -inner, BOTTOM, length, inner * 2, plate - BOTTOM, S9.red),
    box(from, -HALF, plate, length, HALF * 2, 0.03, S9.black),
  ];
}

function steps(s: number) {
  return [
    ...step(s, S9.tenderFront - 0.42, [0.56, 0.9, 1.24], S9.cabFloorZ - 0.03),
  ];
}

function step(s: number, x: number, treads: number[], top: number) {
  const y = s * 1.5;
  return [
    ...treads.map((z) => box(x, y - 0.12, z, 0.4, 0.24, 0.04, S9.red)),
    ...[x + 0.03, x + 0.37].map((px) =>
      tube(point(px, y, 0.52), point(px, y, top), 0.024, S9.red),
    ),
  ];
}
