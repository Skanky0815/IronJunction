import { G1 as g, S1 } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { cab, backhead, firebox, chamber, chamberDoor } from './s1-body';
import { ostbahnFittings, deckSand, ostbahnSide } from './g1-fittings';
import { flatRod } from './flat-rod';
import { ends } from './g3-frame';
import { axles } from './g3-wheels';
import { driverSprings, brakes, splasher } from './s1-frame';
import { ruhrBand } from './p1-lining';
import { panelFrame, tenderPanel } from './prussian-panel';
import {
  tenderDoors,
  waterLid,
  waterNeck,
  springs,
  brakes as tenderBrakes,
} from './s1-tender';
import type { S1Motion } from './s1-model';
import type { G3Variant } from './g3-model';

export const freightShift = (p: Vec3) => point(p.x - 0.85, p.y, p.z);
function rail(s: number) {
  const y = s * 1.14;
  return [
    box(g.joint, s * 0.55 - 0.06, 0.83, g.front - g.joint, 0.12, 0.36, c.red),
    box(g.joint, s * 1.32 - 0.025, 1.12, g.front - g.joint, 0.05, 0.07, c.red),
    box(0.446, s * 0.985 - 0.36, 1.19, g.front - 0.526, 0.72, 0.04, c.black),
    box(g.front - 0.33, s * 0.78 - 0.045, 0.13, 0.09, 0.09, 0.82, c.red),
    flatRod(
      point(-0.913, s * 0.64, 1.11),
      point(0.91, s * 0.64, 0.49),
      0.066,
      c.red,
    ),
    ...g.drivers.map((x) =>
      box(x - 0.15, s * 0.55 - 0.067, 0.62, 0.3, 0.134, 0.24, c.red),
    ),
    ...driverSprings(s, g),
    ...brakes(s, g),
    ...g.drivers.flatMap((x) => splasher(x, s, g)),
    ...[0.55, 0.76].map((z) =>
      box(2.69, y - 0.055, z, 1.97, 0.11, 0.035, c.gearSteel),
    ),
    box(2.69, y - 0.04, 0.55, 0.055, 0.08, 0.64, c.red),
  ];
}
function cylinder(s: number) {
  const at = (x: number) => point(x, 1.14 * s, g.radius);
  return g3Part('cylinder:' + s, [
    tube(at(4.64), at(5.5), 0.315, c.green),
    ...[4.66, 5.43].flatMap((x) => ruhrBand(at, x, 0.328)),
    tube(at(5.5), at(5.56), 0.25, c.black),
    tube(at(5.56), at(5.67), 0.076, c.brass),
    box(4.68, 1.14 * s - 0.21, 0.9, 0.76, 0.42, 0.29, c.green),
    ...panelFrame(4.74, 5.38, s * 1.354, 0.944, 1.15),
    tube({ ...g.cylinder, y: s * g.cylinder.y }, at(5.36), 0.033, c.brass),
  ]);
}
export function g1Frame() {
  return [
    g3Part('frame', [
      ...axles(g.drivers, g.radius),
      ...[-1, 1].flatMap(rail),
      box(g.joint, -0.46, 0.86, 1.42, 0.92, 0.33, c.darkRed),
      box(4.67, -0.93, 1.15, 1.2, 1.86, 0.079, c.black),
      box(4.78, -0.56, 1.22, 0.72, 1.12, 0.62, c.black),
    ]),
    g3Part('drawbar', [
      box(
        g.tenderFront - 0.18,
        -0.07,
        0.93,
        g.joint - g.tenderFront + 0.27,
        0.14,
        0.08,
        c.black,
      ),
    ]),
    ...[-1, 1].map(cylinder),
    ...ends(1, g.front),
    ...ends(-1, g.rear, 0.65),
  ];
}
function lines(s: number) {
  const p = (x: number, z: number, y = 0.72) => point(x, s * y, z);
  return [
    tube(p(0.44, 2.47), p(5.51, 2.47), 0.023, c.green),
    ...[0.62, 1.91, 3.63, 5.29].map((x) =>
      tube(p(x, 2.47, 0.45), p(x, 2.47), 0.02, c.green),
    ),
    tube(p(0.44, 2.08, 0.89), p(3.05, 1.68, 0.89), 0.034, c.black),
    tube(p(3.05, 1.68, 0.89), p(2.59, 1.23, 0.89), 0.032, c.black),
    ...[1.27, 2.46].map((x) =>
      tube(
        p(x, 2.15 - 0.154 * x, 0.6),
        p(x, 2.15 - 0.154 * x, 0.89),
        0.03,
        c.black,
      ),
    ),
  ];
}
export function g1Body() {
  const at = (x: number) => point(x, 0, 2);
  return [
    ...cab(true, true).filter(
      (p) => !p.id.includes(':cab-side:') && !p.id.endsWith(':cab-roof-vent'),
    ),
    ...[-1, 1].map(ostbahnSide),
    backhead(true),
    deckSand(),
    ...ostbahnFittings(),
    ...chamber
      .filter((p) => p !== chamberDoor)
      .map((p) => ({ ...p, origin: freightShift(p.origin) })),
    g3Part('boiler', [
      ...firebox(-0.15, 0.446, c.black),
      ...firebox(0.446, 1.25, c.green),
      box(0.51, -0.42, 0.45, 0.74, 0.84, 0.77, c.black),
      tube(at(1.24), at(4.39), 0.69, c.green),
      tube(at(4.39), at(5.54), 0.715, c.black),
      ...[1.32, 2.39, 3.36, 4.35].flatMap((x) => ruhrBand(at, x, 0.704)),
    ]),
    g3Part('feed-pipes', [-1, 1].flatMap(lines)),
  ];
}

function tenderSide(s: number) {
  const y = s * 1.04;
  return [
    box(g.rear, y - 0.045, 0.77, g.tenderFront - g.rear, 0.09, 0.41, c.red),
    ...g.tenderAxles.flatMap((x) => [
      box(x - 0.18, y - 0.105, 0.34, 0.36, 0.21, 0.46, c.red),
      box(x - 0.12, y + s * 0.12 - 0.045, 0.4, 0.24, 0.09, 0.21, c.red),
      ...springs(x, y + s * 0.1 - 0.05, true),
    ]),
    ...tenderBrakes(s, g, true),
    ...[0.49, 0.84, 1.19].map((z) =>
      box(-1.78, s * 1.36 - 0.16, z - 0.05, 0.52, 0.32, 0.05, c.red),
    ),
    ...[-1.76, -1.34].map((x) =>
      box(x, s * 1.36 - 0.025, 0.44, 0.04, 0.05, 0.75, c.red),
    ),
  ];
}
function bunker() {
  const row = (x: number, z: number) => [
    point(x, -1.18, 2.4),
    point(x, 0, z),
    point(x, 1.18, 2.4),
  ];
  const rows = [row(-4.48, 2.57), row(-3.24, 2.71), row(-2.01, 2.43)];
  return g3Part(
    'tender-coal',
    [
      box(-4.55, -1.22, 2.4, 0.07, 2.44, 0.22, c.green),
      ...[-1, 1].map((s) =>
        box(-4.48, s * 1.2 - 0.04, 2.4, 2.47, 0.08, 0.2, c.green),
      ),
      ...rows.slice(1).flatMap((b, i) =>
        [0, 1].map((j) => ({
          ...surface([rows[i][j], b[j], b[j + 1], rows[i][j + 1]], c.black),
          material: 'coal' as const,
        })),
      ),
    ],
    'tender',
  );
}
const neck = point(g.water.x - S1.water.x, 0, g.tankTop - S1.tankTop);
function tank() {
  return g3Part(
    'tender-tank',
    [
      box(-5.76, -1.3, 1.24, 3.81, 2.6, 1.08, c.green),
      box(-5.76, -1.3, 2.32, 0.16, 2.6, 0.08, c.green),
      box(-5.08, -1.3, 2.32, 3.13, 2.6, 0.08, c.green),
      ...[-1, 1].flatMap((s) => [
        box(-5.6, s * 0.93 - 0.37, 2.32, 0.52, 0.74, 0.08, c.green),
        box(-5.76, s * 1.3 - 0.027, 2.36, 3.81, 0.054, 0.047, c.greenLight),
        ...tenderPanel(-5.67, -2.04, s * 1.303, 1.32, 2.29),
      ]),
    ],
    'tender',
  );
}
export function g1Tender(v: G3Variant, m: S1Motion, moving: boolean) {
  const parts = moving
    ? []
    : [
        g3Part(
          'tender-frame',
          [
            box(g.tenderFront - 0.4, -0.33, 0.85, 0.4, 0.66, 0.33, c.darkRed),
            ...axles(g.tenderAxles, g.tenderRadius, 1.15),
            ...[-1, 1].flatMap(tenderSide),
            box(g.rear, -1.34, 1.18, g.tenderFront - g.rear, 2.68, 0.06, c.red),
          ],
          'tender',
        ),
      ];
  if (v === 'chassis') return parts;
  if (!moving)
    parts.push(
      tank(),
      bunker(),
      g3Part('water-neck', waterNeck(), 'tender', neck),
    );
  return [
    ...parts,
    { ...waterLid(m.water), origin: neck },
    ...tenderDoors(m.tenderDoors, g),
  ];
}
