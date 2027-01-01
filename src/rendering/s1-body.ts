import { marschTop, marschPipes } from './g2-fittings';
import { ruhrBand } from './p1-lining';
import { compoundPipes } from './p32-compound';
import {
  S1 as g,
  G2,
  P1,
  P2,
  P2M,
  P31M,
  P32,
  type SingleLeadingGear,
} from '../shared/s1-geometry';
import { point, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { g3CabFront } from './g3-cab-front';
import { roof as cabRoof } from './g3-cab';
import { cabSides, cabDrop } from './s1-cab';
import { smokeboxFittings } from './g3-smokebox';
import { uprightRevolve } from './g3-shapes';
import { turned } from './s9-hatches';
import { CAB_FLOOR, fireboxBackhead } from './cab-interior';

const { sand, chimney } = g;
export const sandHinge = point(sand.x, -0.36, sand.z - 0.02);
const crown = 2.69;
const at = (x: number) => point(x, 0, 2);
export const cabPoint = (p: Vec3) => point(p.x + 0.266, p.y, p.z + 0.04);

export function sandBox() {
  const z = sandHinge.z;
  return g3Part('sand-box', [
    box(sand.x - 0.32, -0.32, 2.56, 0.64, 0.64, 0.16, c.green),
    ...[-1, 1].flatMap((s) => [
      box(sand.x - 0.32, s * 0.3 - 0.02, 2.72, 0.64, 0.04, z - 2.72, c.green),
      box(sand.x + s * 0.3 - 0.02, -0.28, 2.72, 0.04, 0.56, z - 2.72, c.green),
    ]),
  ]);
}

export function sandLid(open = 0, x = sand.x) {
  const z = sandHinge.z;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => point(sand.x + x * 0.36, y * 0.36, z + 0.04));
  const peak = point(sand.x, 0, z + 0.1);
  const lid = g3Part('sand-lid', [
    box(sand.x - 0.36, -0.36, z, 0.72, 0.72, 0.04, c.green),
    ...corners.map((p, i) => surface([p, corners[(i + 1) % 4], peak], c.green)),
    tube(peak, point(sand.x, 0, z + 0.15), 0.025, c.green),
  ]);
  const part = turned(lid, sandHinge, open * Math.PI * 0.48, 'x');
  return { ...part, origin: { ...part.origin, x: part.origin.x + x - sand.x } };
}

function saddle(passenger: boolean) {
  const base = passenger ? 1.23 : 1.29;
  const profile = [
    [1.1, base],
    [0.69, 1.94],
    [-0.69, 1.94],
    [-1.1, base],
  ];
  const end = (x: number) => profile.map(([y, z]) => point(x, y, z));
  const rear = end(passenger ? 5.65 : 5.56),
    front = end(passenger ? 6.22 : 6.37);
  return [
    surface(front, c.black),
    surface([...rear].reverse(), c.black),
    ...rear.map((p, i) => {
      const j = (i + 1) % rear.length;
      return surface([p, rear[j], front[j], front[i]], c.black);
    }),
  ];
}

export function firebox(from: number, to: number, color: number, z = 2.07) {
  return [
    box(from, -0.62, 1.22, to - from, 1.24, z - 1.22, color),
    tube(point(from, 0, z), point(to, 0, z), 0.62, color),
  ];
}

function boiler(passenger: boolean, ruhr: boolean) {
  return [
    tube(at(1.95), at(5.55), 0.69, c.green),
    ...[1.99, 2.98, 4.59, ruhr ? 5.5 : 5.51].flatMap((x) =>
      ruhr
        ? ruhrBand(at, x, 0.704)
        : [tube(at(x), at(x + 0.034), 0.704, c.lining)],
    ),
    tube(at(5.55), at(6.39), 0.715, c.black),
    ...saddle(passenger),
    ...(ruhr ? firebox(-0.15, 0.446, c.black) : []),
    ...firebox(ruhr ? 0.446 : -0.15, 1.97, c.green),
    box(0.52, -0.42, 0.44, 1.43, 0.84, 0.78, c.black),
  ];
}

function fittingsOnTop(
  passenger: boolean,
  compound: boolean,
  early: boolean,
  ruhr: boolean,
  marsch: boolean,
) {
  return [
    ...(marsch
      ? marschTop()
      : [
          ruhr ? ruhrStack() : stack(early),
          dome(passenger && !compound, early),
        ]),
    compound ? { ...sandBox(), origin: point(-2.39, 0, 0) } : sandBox(),
    g3Part(
      'safety-valve',
      [-1, 1].map((s) =>
        tube(
          point(g.valve.x, s * 0.12, crown - 0.05),
          point(g.valve.x, s * 0.12, g.valve.z),
          0.045,
          c.brass,
        ),
      ),
    ),
  ];
}

function pipes(s: number, gear: SingleLeadingGear) {
  const x = gear.sand.x;
  const p = (x: number, z: number, y = 0.73) => point(x, s * y, z);
  return [
    tube(p(0.44, 2.52), p(5.47, 2.52), 0.024, c.green),
    ...[0.61, 2.21, 3.98, 5.32].map((x) =>
      tube(p(x, 2.52, 0.4), p(x, 2.52), 0.022, c.green),
    ),
    tube(p(0.44, 2.18), p(3.22, 2.18), 0.029, c.copper),
    tube(p(3.22, 2.18), p(3.89, 2.03), 0.029, c.copper),
    tube(p(3.89, 2.03), p(4.36, 1.74), 0.029, c.copper),
    tube(p(x, 2.81, 0.31), p(x, 2.39), 0.025, c.green),
    ...sandPipe(
      p(x, 2.39),
      p(x + 0.03, 0.18),
      gear === P1 ? 1.28 : gear === P2M || gear === P31M ? 1.23 : undefined,
    ),
    ...[0.77, 1.43].flatMap((x) =>
      [x - 0.11, x + 0.11].map((a) =>
        tube(p(a, 2.31, 0.55), p(a, 2.31, 0.608), 0.075, c.greenLight),
      ),
    ),
  ];
}

function sandPipe(top: Vec3, bottom: Vec3, z?: number) {
  if (z === undefined) return [tube(top, bottom, 0.025, c.black)];
  const joint = point(
    top.x + ((bottom.x - top.x) * (top.z - z)) / (top.z - bottom.z),
    top.y,
    z,
  );
  return [tube(top, joint, 0.025, c.green), tube(joint, bottom, 0.025, c.red)];
}

export function pump() {
  const p = (z: number) => point(4.94, 1, z);
  return [
    tube(p(1.29), p(2.05), 0.115, c.black),
    tube(p(1.31), p(1.57), 0.16, c.black),
    tube(p(1.76), p(2.01), 0.16, c.black),
    ...[1.32, 1.56, 1.77, 2.01].map((z) =>
      tube(p(z), p(z + 0.032), 0.18, c.black),
    ),
    tube(p(1.86), point(5.22, 0.95, 1.86), 0.025, c.black),
    tube(point(5.22, 0.95, 1.86), point(5.54, 0.76, 1.63), 0.025, c.black),
  ];
}

function ruhrFloor() {
  const x = P1.joint;
  return g3Part('cab-floor', [
    box(x, -1.34, 1.19, 0.45 - x, 2.68, 0.04, c.black),
    box(x, -1.3, 1.23, 0.4 - x, 2.6, 0.014, CAB_FLOOR, 'timber'),
  ]);
}

export function cab(passenger: boolean, ruhr: boolean, marsch = false) {
  const top = cabPoint(point(0, 0, -cabDrop));
  return [
    ...cabSides(passenger, ruhr, marsch),
    g3Part('cab-front', g3CabFront(c.deckZ + cabDrop), 'engine', top),
    g3Part('cab-roof', cabRoof(), 'engine', top),
    ruhr
      ? ruhrFloor()
      : g3Part('cab-floor', [
          box(g.joint, -1.34, 1.19, 0.52, 2.68, 0.04, c.black),
          box(-0.58, -0.65, 1.19, 1.03, 1.3, 0.04, c.black),
          ...[-1, 1].map((s) =>
            box(-0.58, s * 1.13 - 0.21, 1.19, 1.03, 0.42, 0.04, c.black),
          ),
        ]),
    vent(),
  ];
}

const chamberOffset = point(-0.11, 0, 0.12);
export const chamberHinge = point(
  c.smokeboxFront + 0.14 + chamberOffset.x,
  0.63,
  c.boilerZ + chamberOffset.z,
);
export const chamber = smokeboxFittings().map((p) => ({
  ...p,
  origin: chamberOffset,
}));
export const chamberDoor = chamber.find((p) =>
  p.id.endsWith(':smokebox-door'),
)!;

export function backhead(ruhr: boolean) {
  const face = fireboxBackhead({
    x: -0.155,
    half: 0.62,
    bottom: 1.23,
    shoulder: 2.07,
    top: crown,
  });
  face.points.reverse();
  return g3Part('backhead', [ruhr ? { ...face, color: c.black } : face]);
}

export function engineBody(gear: SingleLeadingGear) {
  const passenger = gear !== g,
    compound = gear === P32,
    ruhr = gear === G2 || gear === P1,
    early = ruhr || gear === P2 || gear === P2M;
  return [
    ...cab(passenger, ruhr, gear === G2),
    ...fittingsOnTop(passenger, compound, early, ruhr, gear === G2).map((p) =>
      gear === G2 && p.id.endsWith(':sand-box')
        ? { ...p, origin: point(gear.sand.x - sand.x) }
        : p,
    ),
    ...chamber.filter((p) => p !== chamberDoor),
    g3Part('boiler', boiler(passenger, ruhr)),
    backhead(ruhr),
    ...supply(gear, passenger),
    ...(passenger && !compound && !ruhr ? [passengerReservoir()] : []),
    g3Part(
      'feed-pipes',
      [-1, 1].flatMap((s) => (gear === G2 ? marschPipes(s) : pipes(s, gear))),
    ),
  ];
}

function supply(gear: SingleLeadingGear, passenger: boolean) {
  if (gear === G2) return [];
  if (gear === P32) return [compoundPipes()];
  return [g3Part('pump', pump(), 'engine', point(0, 0, passenger ? -0.06 : 0))];
}

function passengerReservoir() {
  const at = (x: number) => point(x, 1.09, 1.64);
  return g3Part('air-reservoir', [
    tube(at(1.19), at(2.21), 0.14, c.black),
    ...[1.32, 2.03].flatMap((x) => [
      tube(at(x), at(x + 0.05), 0.152, c.green),
      box(x, 0.99, 1.46, 0.05, 0.2, 0.09, c.black),
    ]),
  ]);
}

function ruhrStack() {
  return g3Part(
    'chimney',
    uprightRevolve(
      chimney.x,
      0,
      [
        [2.6, 0.375],
        [2.75, 0.31],
        [2.91, 0.185],
        [3.82, 0.232],
        [4.02, 0.31],
        [4.09, 0.31],
        [4.1, 0.34],
        [chimney.z, 0.34],
        [chimney.z, 0.255],
        [3.97, 0.255],
      ],
      c.black,
    ),
  );
}
function stack(early: boolean) {
  const rim = early ? 0.245 : 0.315;
  return g3Part(
    'chimney',
    uprightRevolve(
      chimney.x,
      0,
      [
        [2.61, 0.35],
        [2.76, 0.32],
        [2.86, 0.22],
        [3.02, 0.18],
        [4.1, rim - 0.025],
        [4.1, rim],
        [chimney.z, rim],
        [chimney.z, rim - 0.065],
      ],
      c.black,
    ),
  );
}

function dome(passenger: boolean, early: boolean) {
  const dz = early ? -0.28 : passenger ? -0.16 : 0;
  return g3Part(
    'steam-dome',
    uprightRevolve(
      early ? 2.16 : passenger ? 2.58 : 2.73,
      0,
      [
        [2.54, 0.47],
        [2.66, 0.42],
        [3.26 + dz, 0.42],
        [3.35 + dz, 0.38],
        [3.4 + dz, 0.28],
        [3.41 + dz, 0.04],
        [3.49 + dz, 0.04],
      ],
      c.green,
    ),
  );
}

function vent() {
  return g3Part(
    'cab-roof-vent',
    uprightRevolve(
      -0.55,
      0,
      [
        [3.71 - cabDrop, 0.15],
        [3.83 - cabDrop, 0.1],
        [3.87 - cabDrop, 0.17],
        [3.92 - cabDrop, 0.06],
      ],
      c.black,
    ),
  );
}
