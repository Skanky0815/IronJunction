import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export const CRANE_SPAN = 10;
export const CRANE_BASE = 6;
const PORTAL_TOP = 5.6;
const GIRDER = 0.7;
const DECK = PORTAL_TOP + GIRDER;
const STEEL = 0x4b5049;
const STEEL_DARK = 0x353a35;
const HOUSE = 0x56604f;
const JIB = { pivot: [0, 1.2, DECK + 1.1], length: 17, rise: Math.PI / 6 };

const steel = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color = STEEL,
) => box(x, y, z, w, d, h, color, 'platformIron');
const bar = (a: Vec3, b: Vec3, r = 0.07, color = STEEL) =>
  tube(a, b, r, color, 'platformIron');
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: `harbour-crane:${id}`,
  origin: point(),
  anchors: {},
  shapes,
});

function legs() {
  const half = CRANE_SPAN / 2,
    base = CRANE_BASE / 2;
  return [-base, base].flatMap((x) =>
    [-half, half].flatMap((y) => [
      steel(x - 0.25, y - 0.25, 0.75, 0.5, 0.5, PORTAL_TOP - 0.75),
      steel(x - 0.9, y - 0.3, 0.15, 1.8, 0.6, 0.6, STEEL_DARK),
    ]),
  );
}

function bracing() {
  const half = CRANE_SPAN / 2,
    base = CRANE_BASE / 2;
  return [-half, half].flatMap((y) => [
    bar(point(-base, y, 1.2), point(base, y, PORTAL_TOP - 0.3)),
    bar(point(base, y, 1.2), point(-base, y, PORTAL_TOP - 0.3)),
  ]);
}

function girders() {
  const half = CRANE_SPAN / 2,
    base = CRANE_BASE / 2;
  return [
    ...[-base, base].map((x) =>
      steel(x - 0.3, -half - 0.3, PORTAL_TOP, 0.6, CRANE_SPAN + 0.6, GIRDER),
    ),
    ...[-half, half].map((y) =>
      steel(-base - 0.3, y - 0.3, PORTAL_TOP, CRANE_BASE + 0.6, 0.6, GIRDER),
    ),
    steel(-base, -1.8, DECK - 0.1, CRANE_BASE, 3.6, 0.1, STEEL_DARK),
  ];
}

function railing() {
  const half = CRANE_SPAN / 2,
    base = CRANE_BASE / 2,
    z = DECK + 1;
  return [
    ...[-half, half].map((y) =>
      bar(point(-base, y, z), point(base, y, z), 0.025),
    ),
    ...[-base, base].map((x) =>
      bar(point(x, -half, z), point(x, half, z), 0.025),
    ),
    ...[-base, base].flatMap((x) =>
      [-half, 0, half].map((y) =>
        bar(point(x, y, DECK), point(x, y, z), 0.025),
      ),
    ),
  ];
}

export function cranePortal(): Part[] {
  return [
    part('portal-legs', legs()),
    part('portal-bracing', bracing()),
    part('portal-girders', girders()),
    part('portal-railing', railing()),
  ];
}

function house() {
  const z = DECK + 0.4;
  return [
    bar(point(0, 0, DECK), point(0, 0, z), 1.5, STEEL_DARK),
    box(-2, -2.6, z, 4, 3.6, 2.7, HOUSE, 'platformIron'),
    steel(-1.6, -3.5, z, 3.2, 0.9, 1.6, STEEL_DARK),
    box(-1.3, 0.99, z + 1.3, 2.6, 0.02, 1.1, 0x2c3330, 'platformIron'),
    box(2, -1.4, z + 0.2, 0.02, 0.9, 2, 0x2c3330, 'platformIron'),
  ];
}

function houseRoof() {
  const z = DECK + 3.1,
    ridge = z + 0.6;
  return [-1, 1].map((side) =>
    surface(
      [
        point(side * 2.15, -2.75, z),
        point(side * 2.15, 1.15, z),
        point(0, 1.15, ridge),
        point(0, -2.75, ridge),
      ],
      0x4f514a,
      'roofingFelt',
    ),
  );
}

export function craneHouse(): Part[] {
  return [part('house', house()), part('house-roof', houseRoof())];
}

function jibPoint(t: number, side: number): Vec3 {
  const [x, y, z] = JIB.pivot,
    width = 0.55 - 0.4 * t,
    along = JIB.length * t;
  return point(
    x + side * width,
    y + along * Math.cos(JIB.rise),
    z + along * Math.sin(JIB.rise),
  );
}

function jibChords() {
  return [-1, 1].map((side) => bar(jibPoint(0, side), jibPoint(1, side), 0.09));
}

function jibLattice() {
  const steps = 10;
  return Array.from({ length: steps }, (_, i) => {
    const a = i / steps,
      b = (i + 1) / steps;
    return [
      bar(jibPoint(a, -1), jibPoint(b, 1), 0.035),
      bar(jibPoint(b, 1), jibPoint(b, -1), 0.035),
    ];
  }).flat();
}

export function craneTip(): Vec3 {
  return jibPoint(1, 0);
}

function rigging() {
  const apex = point(0, -2.2, DECK + 5.6),
    tip = craneTip();
  return [
    ...[-1, 1].map((side) =>
      bar(point(side * 1.4, -2.4, DECK + 3.1), apex, 0.08),
    ),
    bar(apex, tip, 0.025, STEEL_DARK),
    bar(apex, point(0, -3.3, DECK + 2), 0.025, STEEL_DARK),
  ];
}
export function craneHoist(hookHeight: number) {
  const tip = craneTip(),
    hook = point(tip.x, tip.y, hookHeight);
  return [
    bar(tip, hook, 0.02, STEEL_DARK),
    steel(tip.x - 0.2, tip.y - 0.2, hook.z - 0.5, 0.4, 0.4, 0.5, STEEL_DARK),
  ];
}

export function craneJib(hookHeight: number | null = 2.2): Part[] {
  return [
    part('jib-chords', jibChords()),
    part('jib-lattice', jibLattice()),
    part(
      'rigging',
      hookHeight === null
        ? rigging()
        : [...rigging(), ...craneHoist(hookHeight)],
    ),
  ];
}

export function harbourCraneParts(): Part[] {
  return [
    {
      id: 'harbour-crane',
      origin: point(),
      shapes: [],
      anchors: {
        ground: point(),
        hook: point(craneTip().x, craneTip().y, 2.2),
        selection: point(0, 0, DECK / 2),
      },
    },
    ...cranePortal(),
    ...craneHouse(),
    ...craneJib(),
  ];
}
