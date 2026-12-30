import { endBeam } from './g81-frame';
import {
  frontDeck,
  cabFoot,
  boilerSide,
  cylinder,
  smokeBox,
  smokeDoor,
  chimney,
  cladding,
  reservoir,
  guide,
} from './g82-details';
import { g81TenderChassis } from './g81-tender-chassis';
import { CAB_FLOOR } from './cab-interior';
import { G82 as g } from '../shared/g9-geometry';
import { g81Anchors } from './g81-anchors';
import { g81Wheel } from './g81-wheel';
import { G81 as c, g81Part } from './g81-spec';
import { box, tube } from './platform-primitives';
import { point as p, type Part } from './modular/assembly';
import { sandLine } from './goods-fittings';
import { tenderFallPlate } from './tender-fall-plate';
import type { G81Variant } from './g81-model';

const { endShift: d, gearShift: k, pilot: x } = g;
const { tenderAxles, sand } = g;
const lift = 0.37;

const cab = 2 * d - 0.68;
export function keepG82Part(part: Part) {
  return !/^g81:(small-right-tank|cab-right-tank|door-hardware|handrail-supports|cab-lining|tender-lining)$/.test(
    part.id,
  );
}
export function g82Anchors(variant: G81Variant) {
  const a = g81Anchors(variant);
  for (const [key, v] of Object.entries(a)) {
    if (key.startsWith('wheel:engine:'))
      v.x = g.drivers[Number(key.split(':')[2])] + k - d;
    else if (key.startsWith('wheel:tender:'))
      v.x = tenderAxles[Number(key.split(':')[2])] + d;
    else if (key === 'motion:drive-axle')
      Object.assign(v, p(g.drivers[1] + k - d, 0, g.radius));
    else if (key.includes('sand:')) {
      v.x =
        sand[Number(key.endsWith('front'))] -
        d +
        (key.startsWith('hatch') ? 0.39 : 0);
      v.z += g.sandLift;
    } else if (key === 'smoke:chimney') Object.assign(v, p(7 - d, 0, 4.435));
    else if (/^(crew:(left|right)|fitting:)/.test(key)) {
      v.x += key.startsWith('crew') ? cab - d : 1.08 - d;
      v.z += key.startsWith('crew') ? lift : 0.29;
    } else v.x += /tender|water|coal|drawbar|:rear/.test(key) ? d : -d;
  }
  return endAnchors(a, variant);
}
function endAnchors(a: ReturnType<typeof g81Anchors>, variant: G81Variant) {
  for (const name of ['left', 'right']) {
    const step = a['crew:tender:' + name];
    if (step) step.z = 1.59;
  }
  if (variant !== 'tender')
    for (const s of [-1, 1]) a['wheel:engine:4:' + s] = p(x - d, s * 0.7175, 0);
  return a;
}
export function g82Pilot(rotation: number, full: boolean) {
  const wheels = [-1, 1].flatMap((s) =>
    g81Wheel(x, 0.5, s, false, (rotation * g.radius) / 0.5, full),
  );
  if (full)
    wheels.push(
      g81Part('pilot-frame', [
        tube(p(x, -0.78, 0.5), p(x, 0.78, 0.5), 0.079, c.red),
        ...[-1, 1].flatMap((s) => [
          box(x - 0.21, s * 0.54 - 0.09, 0.36, 0.42, 0.18, 0.48, c.darkRed),
          tube(p(6.32, s * 0.5, 0.85), p(x, s * 0.54, 0.5), 0.079, c.red),
          box(8.13, s * 0.72 - 0.04, 0.13, 0.11, 0.08, 0.87, c.red),
        ]),
      ]),
    );
  return wheels;
}
function frame() {
  return g81Part('engine-frame', [
    box(6.73, -1.36, 1.12, 1.845, 2.72, 0.06, c.black),
    box(-2.45 + 2 * d, -1.23, 1.41, 1.59, 2.46, 0.155, c.red),
    box(-2.45 + 2 * d, -0.65, 1.18, 1.59, 1.3, 0.23, c.red),
    ...[-1, 1].flatMap((s) => [
      box(-2.45 + 2 * d, s * 0.55 - 0.06, 0.53, 7.86, 0.12, 0.98, c.red),
      box(6.7, s * 0.55 - 0.06, 0.83, 1.715, 0.12, 0.29, c.red),
      box(0.435, s * 1.1 - 0.29, 2.12, 6.45, 0.58, 0.066, c.red),
      box(0.435, s * 1.1 - 0.29, 2.186, 6.45, 0.58, 0.014, c.black),
      ...g.drivers.map((a) =>
        box(a + k - 0.21, s * 0.55 - 0.09, 0.47, 0.42, 0.18, 0.44, c.darkRed),
      ),
      ...[1.26, 2.76, 4.26, 5.76].map((a) =>
        box(a - 0.075, s * 0.55 - 0.14, 1.46, 0.15, 0.28, 0.84, c.red),
      ),
    ]),
  ]);
}
function barrel() {
  return g81Part('boiler', [
    tube(p(0.34, 0, 2.96), p(5.77, 0, 2.96), 0.925, c.green),
    ...[1.86, 3.48, 4.99, 5.73].map((a) =>
      tube(p(a, 0, 2.96), p(a + 0.045, 0, 2.96), 0.936, c.black),
    ),
    ...[-1, 1].flatMap((s) => [
      tube(p(0.42, s * 0.9, 3.36), p(7.79, s * 0.9, 3.36), 0.026, c.green),
      ...[0.65, 3.01, 5.6, 7.71].map((a) =>
        tube(p(a, s * 0.75, 3.36), p(a, s * 0.9, 3.36), 0.023, c.black),
      ),
    ]),
  ]);
}
function fittings(id: string, part: Part) {
  if (id === 'front-buffer-beam') return g81Part(id, endBeam(c.front, 1, 0.22));
  if (id === 'engine-frame') return frame();
  if (id === 'boiler') return barrel();
  if (id === 'boiler-lining')
    return g81Part(
      id,
      [-1, 1].flatMap((s) =>
        [1.2, 3.35, 4.87].map((a) =>
          tube(p(a, s * 0.56, 1.47), p(a, s * 1.03, 2.12), 0.046, c.red),
        ),
      ),
    );
  if (id === 'boiler-pipes')
    return g81Part(
      id,
      [-1, 1].flatMap((s) => [
        ...boilerSide(s),
        ...sandLine(s, sand[0], g.drivers[0] + k + 0.75, 2.96, 0.91),
        ...sandLine(s, sand[1], g.drivers[2] + k + 0.75, 2.96, 0.91),
        tube(
          p(0.43, s * 0.88, 2.58),
          p(5.78, s * 0.88, 2.58),
          0.036,
          c.greenLight,
        ),
      ]),
    );
  return cabEquipment(id, part);
}
function cabEquipment(id: string, part: Part) {
  const side = Number(id.split(':')[1]);
  if (id.startsWith('apron:')) return cladding(side);
  if (id.startsWith('cylinder:')) return cylinder(side);
  if (id.startsWith('crosshead-guide:')) return guide(side);
  if (id === 'air-reservoir') return reservoir(1);
  if (id === 'long-tank:left') return reservoir(-1);
  if (id === 'front-lamp-sheet') return frontDeck();
  if (id === 'smokebox') return smokeBox();
  if (id === 'chimney') return chimney();
  if (id === 'smokebox-door') return smokeDoor(part.shapes);
  return cabFloor(id, part);
}
function cabFloor(id: string, part: Part) {
  if (id.startsWith('cab-entry:'))
    return g81Part(id, cabFoot(Number(id.split(':')[1])));
  if (id === 'cab-floor')
    return g81Part(
      id,
      [box(-2.45, -1.23, 1.565, 1.59, 2.46, 0.035, CAB_FLOOR, 'platformWood')],
      'engine',
      p(2 * d),
    );
  return cabVent(id, part);
}
function cabVent(id: string, part: Part) {
  if (id === 'fall-plate')
    return g81Part(
      id,
      tenderFallPlate({
        hinge: -2.24,
        tip: -2.78,
        hingeZ: 1.6,
        tipZ: 1.59,
        half: 0.6,
      }),
      'engine',
      p(2 * d),
    );
  if (id === 'cab-vent')
    return g81Part(
      id,
      [
        box(-1.83, -0.51, 4.05, 1.34, 1.02, 0.205, c.roof),
        box(-1.88, -0.56, 4.255, 1.44, 1.12, 0.055, c.black),
      ],
      'engine',
      p(cab),
    );
  return part;
}
export function g82Part(part: Part): Part {
  const id = part.id.slice(4);
  const move = (dx: number, z = 0): Part => ({
    ...part,
    origin: p(part.origin.x + dx, part.origin.y, part.origin.z + z),
  });
  if (id === 'engine') return move(-d);
  if (id === 'tender') return move(d);
  if (id === 'tender-frame')
    return g81Part(id, g81TenderChassis(tenderAxles), 'tender');
  if (
    part.parent === 'g81:tender' &&
    id.startsWith('wheel:') &&
    part.origin.x === c.tenderAxles[1]
  )
    return move(tenderAxles[1] - part.origin.x);
  if (part.parent !== 'g81:engine') return part;
  if (
    /^(wheel:|axle:|coupling-rod:|connecting-rod:|heusinger:|reverser:)/.test(
      id,
    )
  )
    return move(k);
  if (/^(cab-(side|front|roof|rear)|boiler-backhead|firebox$)/.test(id))
    return move(cab, lift);
  if (id === 'drawbar') return move(2 * d);
  if (id === 'firebox-underbody') return move(cab);
  return topParts(id, part, move);
}
function topParts(
  id: string,
  part: Part,
  move: (dx: number, z?: number) => Part,
) {
  if (/^(safety-valves|second-cab-fitting)/.test(id)) return move(1.08, 0.29);
  if (id.startsWith('sand-'))
    return move(id.endsWith(':0') ? sand[0] - 2.05 : sand[1] - 4.7, g.sandLift);
  if (id === 'steam-dome')
    return g81Part(id, [
      tube(p(3.43, 0, 3.76), p(3.43, 0, 4.105), 0.512, c.green),
      tube(p(3.43, 0, 4.105), p(3.43, 0, 4.16), 0.455, c.green),
    ]);
  if (id === 'air-pump') return move(3.03 - c.axles[1], 0.6);
  if (id === 'feed-pump:left') return move(3.11 - c.axles[1], 0.6);
  return plateOrFitting(id, part);
}
function plateOrFitting(id: string, part: Part) {
  if (id.startsWith('nameplate:'))
    return g81Part(id, [
      box(
        6.69,
        Number(id.split(':')[1]) * 0.93 - 0.012,
        2.935,
        0.62,
        0.024,
        0.29,
        c.black,
      ),
    ]);
  return fittings(id, part);
}
