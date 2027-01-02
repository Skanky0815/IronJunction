import { G43 as g } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { g3EngineFrame, ends } from './g3-frame';
import { g3Cylinders } from './g3-gear';
import { g3Boiler } from './g3-boiler';
import { g3Hatches } from './g3-hatches';
import type { G3Motion } from './g3-motion';
import { compoundCab, compoundDetails } from './g42-details';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { sidePrism, uprightRevolve } from './g3-shapes';
import { panelDivider } from './prussian-panel';
import { driverSprings } from './s1-frame';

const dx = g.front - c.front;
export const unionLift = g.boilerZ - c.boilerZ;
export const cabOffset = g.joint - c.joint;
const place = (part: Part, x = dx, z = 0) => ({
  ...part,
  origin: point(part.origin.x + x, part.origin.y, part.origin.z + z),
});
const deck = g.deck;
const sides = [-1, 1];
function board(s: number) {
  const strip = (a: number, b: number, z: number, inner: number) => ({
    ...box(
      a,
      s > 0 ? inner : -1.35,
      z - 0.058,
      b - a,
      1.35 - inner,
      0.058,
      c.red,
    ),
    faceStyles: { zMax: { color: c.black } },
  });
  return [
    strip(g.joint, 0.32, 1.19, 0),
    strip(0.32, 5.4, deck, 0.19),
    strip(5.4, 6.51, 1.6, 0.42),
    strip(6.51, g.front - 0.08, 1.19, 0),
    box(5.36, s > 0 ? 0.42 : -1.35, deck - 0.058, 0.04, 0.93, 0.168, c.red),
    box(6.47, s > 0 ? 0.42 : -1.35, 1.13, 0.04, 0.93, 0.41, c.black),
    box(0.31, s * 0.52 - 0.06, 1.16, 5.14, 0.12, 0.093, c.red),
    box(0.31, s * 0.49 - 0.065, 1.31, 5.14, 0.13, 0.123, c.darkRed),
    ...[0.4, 1.94, 3.8, 5.35].flatMap((x) => [
      box(x, s * 0.52 - 0.06, 1.25, 0.135, 0.12, 0.07, c.red),
      box(x, s * 0.84 - 0.31, deck - 0.14, 0.085, 0.62, 0.084, c.red),
    ]),
  ];
}
function cylinders(s: number) {
  const y = s * 1.14;
  const r = g.cylinders[s > 0 ? 0 : 1] / 2 + 0.075;
  return [
    ...g3Cylinders(s, true, r).map((p) => place(p, dx, 0.01)),
    g3Part('valve-chest:' + s, [
      box(5.56, y - 0.25, 0.82, 0.81, 0.5, 0.61, c.green),
      box(5.52, y - 0.264, 1.38, 0.89, 0.528, 0.06, c.black),
      box(5.56, s > 0 ? 0.53 : -1.29, 1.43, 0.81, 0.76, 0.13, c.black),
      box(5.45, s > 0 ? 0.54 : -0.9, 1.6, 0.97, 0.36, 0.48, c.black),
      box(4.21, y - 0.068, 1.19, 0.13, 0.136, 0.25, c.red),
      tube(
        point(6.45, y, g.radius),
        point(6.78, y, g.radius),
        0.045,
        c.gearSteel,
      ),
      tube(point(6.26, y, g.radius - r), point(6.26, y, 0.24), 0.029, c.brass),
    ]),
  ];
}
export function unionFrame() {
  const frame = g3EngineFrame(
    g.radius,
    g.drivers.map((x) => x - dx),
    0.06,
    [],
  );
  return [
    ...frame.filter((p) => p.id !== 'g3:cab-handles').map((p) => place(p)),
    g3Part('running-board', sides.flatMap(board)),
    g3Part(
      'springs',
      sides.flatMap((s) => driverSprings(s, g)),
    ),
    ...sides.flatMap(cylinders),
    ...ends(1, g.front),
  ];
}

function sandPipe(s: number) {
  const at = (x: number, y: number, z: number) => point(x, s * y, z);
  const a = at(g.sand.x, 0.32, 2.9),
    b = at(4.09, 0.74, 2.34),
    d = at(3.84, 0.74, deck);
  return [
    tube(a, b, 0.022, c.green),
    tube(b, d, 0.022, c.green),
    tube(d, at(3.65, 0.74, 0.42), 0.022, c.red),
    tube(at(3.65, 0.74, 0.42), at(3.54, 0.74, 0.08), 0.022, c.red),
    tube(at(0.31, 0.82, 2.23), at(5.29, 0.82, 2.23), 0.021, c.greenLight),
    ...[0.57, 2.18, 3.87, 5.27].map((x) =>
      tube(at(x, 0.63, 2.23), at(x, 0.82, 2.23), 0.018, c.green),
    ),
  ];
}
function smokeboxDetails() {
  return [
    tube(point(6.31, 0, 2.77), point(6.31, 0, 3.08), 0.048, c.black),
    ...uprightRevolve(
      6.31,
      0,
      [
        [3.04, 0.154],
        [3.08, 0.144],
        [3.22, 0.096],
        [3.27, 0.045],
        [3.33, 0.035],
      ],
      c.brass,
    ),
    ...sides.flatMap((s) => [
      box(5.48, s * 0.89 - 0.21, 1.6, 0.9, 0.42, 0.48, c.black),
      box(5.46, s * 0.89 - 0.22, 2.08, 0.94, 0.44, 0.035, c.black),
    ]),
  ];
}
function roofBracket(s: number) {
  const y = s * 1.33;
  return sidePrism(
    [
      [-1.18, 2.92],
      [-1.18, 3.2],
      [-2.15, 3.2],
      [-2.09, 3.12],
      [-1.36, 3.12],
      [-1.25, 3.07],
    ],
    y + 0.022,
    y - 0.022,
    c.green,
  );
}
function cabHandle(s: number) {
  return tube(
    point(-1.16, s * 1.35, 1.26),
    point(-1.16, s * 1.35, 2.2),
    0.019,
    c.black,
  );
}
function fittings() {
  return [
    ...compoundCab(true).map((p) => place(p, cabOffset)),
    ...compoundDetails(true)
      .filter((p) => p.id !== 'g3:lower-guides')
      .map((p) =>
        p.id === 'g3:cab-sill' ? place(p, cabOffset) : place(p, dx, unionLift),
      ),
    g3Part('sand-pipes', sides.flatMap(sandPipe)),
    g3Part('firebox-base', [
      box(0.31, -0.48, 1.19, 0.765, 0.96, 0.245, c.black),
      box(c.backhead + dx, -0.62, 1.19, 1.565, 1.24, unionLift, c.green),
      box(5.45, -0.56, 1.14, 1.01, 1.12, 0.26, c.black),
    ]),
    g3Part('bell', smokeboxDetails()),
    g3Part('cab-handles', sides.map(cabHandle)),
    g3Part('roof-brackets', sides.flatMap(roofBracket)),
    g3Part('feed-pump', [
      tube(point(1.16, 0.97, deck), point(1.16, 0.97, 2.32), 0.079, c.black),
      ...[1.61, 1.95].map((z) =>
        tube(point(1.16, 0.97, z), point(1.16, 0.97, z + 0.25), 0.146, c.green),
      ),
      tube(point(1.16, 0.97, 2.26), point(1.16, 0.58, 2.26), 0.034, c.green),
    ]),
  ];
}
const omitted = new Set([
  'g3:feed-pipes',
  'g3:boiler-handrails',
  'g3:chimney',
  'g3:top-lamp',
]);
let boiler: Part[] | undefined;
export function unionBody(m: G3Motion, moving: boolean) {
  const parts = (boiler ??= g3Boiler(0.64, true).filter(
    (p) => !omitted.has(p.id),
  ));
  const result = g3Hatches(parts, m)
    .filter(
      (p) => !moving || p.id === 'g3:sand-lid' || p.id === 'g3:smokebox-door',
    )
    .map((p) => {
      if (p.id === 'g3:ashpan') return place(p);
      if (p.id === 'g3:steam-dome') return place(p, 3.09 - c.domeX, unionLift);
      if (p.id === 'g3:sand-box' || p.id === 'g3:sand-lid')
        return place(p, g.sand.x - c.sandX, unionLift);
      return place(p, dx, unionLift);
    });
  return moving ? result : [...result, ...fittings()];
}
export function unionTender() {
  return g3Part(
    'tender-rim',
    sides.flatMap((s) => [
      box(-6.36, s * 1.306 - 0.041, 2.48, 3.94, 0.082, 0.088, c.green),
      box(-6.35, s * 1.306 - 0.052, 2.56, 3.92, 0.104, 0.026, c.greenLight),
      ...[-5.29, -3.19].flatMap((x) => panelDivider(x, s * 1.346, 1.32, 2.42)),
    ]),
    'tender',
  );
}
