import { horseTrunk } from './village-livestock';
import { point, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import type { Part } from './modular/assembly';

const COATS = [
  { coat: 0x8d5634, mane: 0x1d1712, blaze: false },
  { coat: 0x5e3a24, mane: 0x15110d, blaze: true },
  { coat: 0xa8653a, mane: 0x6b3518, blaze: true },
  { coat: 0xa49c90, mane: 0x5d5750, blaze: false },
];
const POLL = point(-0.02, 0, 0.6),
  CHEEK = point(0.22, 0, 0.5),
  MUZZLE = point(0.46, 0, 0.34);

export function pfwHorseHead(index: number): Part['shapes'] {
  const c = COATS[index % COATS.length];
  return [
    tube(point(-0.6, 0, 0.18), POLL, 0.13, c.coat),
    tube(POLL, CHEEK, 0.115, c.coat),
    tube(CHEEK, MUZZLE, 0.085, c.coat),
    tube(point(-0.6, 0, 0.32), point(-0.06, 0, 0.74), 0.045, c.mane),
    tube(POLL, point(0.06, 0, 0.66), 0.04, c.mane),
    ...[-1, 1].flatMap((s) => [
      tube(
        point(-0.04, s * 0.06, 0.68),
        point(-0.07, s * 0.075, 0.8),
        0.024,
        c.coat,
      ),
      box(0.06, s * 0.105 - 0.012, 0.55, 0.05, 0.024, 0.035, 0x0d0b09),
      box(0.37, s * 0.045 - 0.01, 0.2, 0.04, 0.02, 0.03, 0x1a1411),
    ]),
    ...(c.blaze ? blaze() : []),
    ...halter(),
  ];
}
const along = (a: Vec3, b: Vec3, t: number, lift: number) => {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    l = Math.hypot(dx, dz);
  return point(
    a.x + dx * t - (dz / l) * lift,
    0,
    a.z + dz * t + (dx / l) * lift,
  );
};
function blaze() {
  return [
    tube(
      along(POLL, CHEEK, 0.35, 0.1),
      along(CHEEK, MUZZLE, 0, 0.1),
      0.028,
      0xe4ddcf,
    ),
    tube(
      along(CHEEK, MUZZLE, 0, 0.1),
      along(CHEEK, MUZZLE, 0.85, 0.07),
      0.025,
      0xe4ddcf,
    ),
  ];
}
function halter() {
  const nose = along(CHEEK, MUZZLE, 0.45, 0);
  return [
    tube(
      point(nose.x, -0.095, nose.z),
      point(nose.x, 0.095, nose.z),
      0.018,
      0x2d241c,
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(nose.x, s * 0.095, nose.z),
        point(0.0, s * 0.12, 0.6),
        0.014,
        0x2d241c,
      ),
    ),
  ];
}

export const horseBody = (i: number) =>
  horseTrunk(COATS[i % COATS.length].coat);
