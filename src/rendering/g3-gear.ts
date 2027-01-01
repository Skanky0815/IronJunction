import { ruhrBand } from './p1-lining';
import { allanGear } from './g3-allan';
import { flatRod } from './flat-rod';
import { t11CrossheadGuide, t11CrossheadShoe } from './t11-crosshead';
import { flutedRod } from './p8-running-gear';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3, g3Radius, type G3Region, g3Part } from './g3-spec';
import { lengthRevolve } from './g3-shapes';
import { G3_CROSSHEAD, G3_MOTION, g3Crosshead, g3Pin } from './g3-motion';

const Y = 1.14;
const BORE = 0.3;

export function g3Gear(rotation = 0, region: G3Region = 'preussen') {
  const parts = [
    g3Part('reach-rod', reachRod()),
    ...(region !== 'preussen'
      ? allanGear(rotation)
      : [g3Part('inside-motion', insideMotion())]),
    ...[-1, 1].flatMap((s) => [
      ...g3Cylinders(s),
      ...g3RunningGear(s, rotation),
    ]),
  ];
  const dz = g3Radius(region) - G3.radius;
  return dz ? parts.map((p) => ({ ...p, origin: point(0, 0, dz) })) : parts;
}

export function g3RunningGear(s: number, rotation = 0) {
  return [
    g3Part(`coupling-rods:${s}`, coupling(s, rotation)),
    g3Part(`connecting-rod:${s}`, connecting(s, rotation)),
  ];
}

const LENGTH = G3.cylinderFront - G3.cylinderRear;
const profile = (bore: number): [number, number][] => [
  [-0.06, 0.08],
  [-0.04, bore - 0.02],
  [0, bore + 0.03],
  [LENGTH, bore + 0.03],
  [LENGTH + 0.04, bore - 0.02],
  [LENGTH + 0.08, 0.12],
  [LENGTH + 0.09, 0],
];

function cylinder(s: number, lined: boolean, bore: number) {
  const y = s * Y,
    z = G3_MOTION.pistonZ,
    rear = G3.cylinderRear;
  return [
    ...lengthRevolve(rear, y, z, profile(bore).slice(0, 3), G3.black),
    tube(
      point(rear, y, z),
      point(G3.cylinderFront, y, z),
      bore + 0.03,
      G3.green,
    ),
    ...lengthRevolve(rear, y, z, profile(bore).slice(3), G3.black),
    ...cylinderBands(y, z, lined, bore),
    box(
      rear + 0.08,
      s > 0 ? 0.62 : -0.92,
      z + 0.12,
      LENGTH - 0.16,
      0.3,
      G3.deckZ - z - 0.16,
      G3.black,
    ),
    tube(point(rear - 0.1, y, z), point(rear - 0.2, y, z), 0.05, G3.steel),
  ];
}

function cylinderBands(y: number, z: number, lined: boolean, bore: number) {
  const at = (x: number) => point(x, y, z);
  return [
    G3.cylinderRear + 0.02,
    G3.cylinderFront - (lined ? 0.066 : 0.05),
  ].flatMap((x) =>
    lined
      ? ruhrBand(at, x, bore + 0.044)
      : [tube(at(x), at(x + 0.03), bore + 0.05, G3.lining)],
  );
}
function coupling(s: number, rotation: number) {
  const pins = G3.axles.map((x) => g3Pin(x, s, rotation));
  return [
    ...flutedRod(pins[0], pins[1], s, 0.06, G3.gearSteel),
    ...flutedRod(pins[1], pins[2], s, 0.06, G3.gearSteel),
  ];
}

function connecting(s: number, rotation: number) {
  const pin = g3Pin(G3.axles[1], s, rotation),
    cross = g3Crosshead(s, rotation);
  return [
    ...flutedRod({ ...pin, y: cross.y }, cross, s, 0.07, G3.gearSteel),
    ...t11CrossheadShoe(cross, G3_CROSSHEAD),
    tube(
      cross,
      point(G3.cylinderRear, cross.y, G3_MOTION.pistonZ),
      0.04,
      G3.steel,
    ),
  ];
}

function reachRod() {
  const from = point(G3.cabFront - 0.25, 1.02, 2.2),
    to = point(G3.axles[1] + 1.55, 1.02, 1.62);
  return [
    flatRod(from, to, 0.025, G3.gearSteel),
    tube(to, point(to.x + 0.02, 0.62, to.z - 0.02), 0.03, G3.gearSteel),
    box(G3.cabFront - 0.42, 0.88, G3.deckZ, 0.14, 0.14, 0.95, G3.red),
  ];
}

function insideMotion() {
  const x = G3.axles[1];
  return [-0.32, 0.32].map((y) =>
    flatRod(
      point(x + 0.2, y, G3.radius + 0.05),
      point(G3.cylinderRear, y, G3.radius + 0.1),
      0.03,
      G3.gearSteel,
    ),
  );
}

export function g3Cylinders(s: number, lined = false, bore = BORE) {
  return [
    g3Part(`cylinders:${s}`, cylinder(s, lined, bore)),
    g3Part(`crosshead-guide:${s}`, t11CrossheadGuide(s, G3_CROSSHEAD)),
  ];
}
