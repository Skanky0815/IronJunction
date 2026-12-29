import { flatDeck, tank, bunker } from './wt5-tanks';
import { WT5 as g } from '../shared/wt5-geometry';
import { T161 } from '../shared/t161-geometry';
import { point as p, placeAssembly, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { closed, servicePose, type T18Service } from './t18-service';
import { smokeboxDoor } from './t161-boiler';
import { part, sides, gear, black, olive } from './vic-gear';
import { body, waterHatch } from './vic-body';
import { lamps, upperFrontLamp, rearLampMounts } from './vic-model';
import {
  wt5Anchors,
  waterHinge,
  wt5Drive,
  doorX,
  lampShift,
  lampLift,
} from './wt5-anchors';
import { wuerttembergPaint } from './engine-paint';
import { PLATE_COLOR } from './loco-plates';
import { addLocoPlates, type Plaque } from './loco-plate-lettering';
import type { Container } from './scene';
const [paint, edge, red] = wuerttembergPaint;
const z = T161.boilerZ;
function boiler() {
  return part('boiler', [
    tube(p(-2.03, 0, z), p(3.12, 0, z), 0.765, paint),
    box(-2.03, -0.71, 1.71, 1.41, 1.42, 1, black),
    ...[-1.6, -0.6, 0.69, 1.47, 2.7].map((x) =>
      tube(p(x, 0, z), p(x + 0.052, 0, z), 0.78, black),
    ),
    tube(p(-1.22, 0, 3.38), p(-1.22, 0, 3.79), 0.218, paint),
    ...[-1.32, -1.12].map((x) =>
      tube(p(x, 0, 3.77), p(x, 0, 3.98), 0.065, 0xb49256),
    ),
    tube(p(0.14, 0, 3.33), g.sand, 0.29, paint),
    tube(p(2.08, 0, 3.3), p(2.08, 0, 3.91), 0.358, paint),
    tube(p(2.08, 0, 3.91), p(2.08, 0, 3.97), 0.313, edge),
    ...sides.flatMap((s) => [
      tube(p(-1.93, s * 0.82, 3.11), p(4.44, s * 0.82, 3.11), 0.023, black),
      ...[-1.33, 0.73, 2.6, 4.42].map((x) =>
        tube(p(x, s * 0.63, 3.11), p(x, s * 0.82, 3.11), 0.028, edge),
      ),
      tube(p(0.14, s * 0.27, 3.68), p(0.32, s * 0.79, 2.84), 0.032, black),
    ]),
  ]);
}
function smoke() {
  return part('smokebox', [
    tube(p(3.09, 0, z), p(4.55, 0, z), 0.806, black),
    tube(p(4.5, 0, z), p(4.55, 0, z), 0.845, edge),
    box(3.17, -0.61, 1.53, 1.31, 1.22, 0.84, black),
    tube(p(4.05, 0, 3.44), p(4.05, 0, 3.57), 0.3, black),
    tube(p(4.05, 0, 3.55), p(4.05, 0, 4.16), 0.199, black),
    tube(p(4.05, 0, 4.15), g.chimney, 0.238, edge),
  ]);
}
function shift(a: Part, x: number, dz = 0): Part {
  return { ...a, origin: p(a.origin.x + x, a.origin.y, a.origin.z + dz) };
}
function cabPosition(a: Part) {
  if (a.id === 'vic:bunker') return a;
  if (a.id === 'vic:hatch:sand') return shift(a, 0, g.sand.z - 4.16);
  if (a.id === 'vic:hatch:coal') return shift(a, 0.25, g.coal.z - 3.058);
  return shift(a, 0.25);
}
function smallPlate(s: number) {
  return [box(-2.87, s * 1.498 - 0.017, 1.96, 0.32, 0.034, 0.08, 0xb9a177)];
}
function upper(m: T18Service) {
  return [
    ...body(m, false, bunker, smallPlate).map(cabPosition),
    ...sides.flatMap((s) => [
      tank(s),
      ...waterHatch(s, m.water, waterHinge(s)),
      shift(lamps(s), lampShift(s, 1), lampLift(s, 1)),
    ]),
    boiler(),
    smoke(),
    shift(upperFrontLamp(), lampShift(1, 0), lampLift(1, 0)),
    ...rearLampMounts().map((a) => shift(a, 0.25)),
    {
      ...part(
        'smokebox-door',
        smokeboxDoor().shapes.map((q) =>
          q.color === 0x0e0e10 ? { ...q, color: black } : q,
        ),
        p(doorX),
      ),
      anchors: { hinge: T161.doorHinge },
    },
  ];
}
function finish(a: Part): Part {
  const shapes = a.shapes.map((q) => {
    const color =
      q.color === olive
        ? paint
        : q.color === 0x762e24
          ? red
          : q.color === 0xda3823
            ? edge
            : q.color;
    return color === paint || color === edge || color === red
      ? { ...q, color, material: 'locomotivePaint' as const }
      : q;
  });
  return { ...a, id: a.id.replace(/^vic:/, 'wt5:'), parent: 'wt5', shapes };
}
function cylinderGuard(s: number) {
  const y = s * g.cylinder.y;
  const at = (x: number) => p(x, y, wt5Drive.pistonZ);
  return part('cylinder-guard:' + s, [
    tube(at(4.16), at(4.205), 0.325, edge),
    tube(at(4.205), at(4.23), 0.277, black),
    tube(at(4.23), at(4.305), 0.128, edge),
    tube(at(4.305), at(4.755), 0.069, black),
    tube(at(4.755), at(4.795), 0.078, edge),
    box(3.24, y - 0.385, 0.88, 0.88, 0.77, 0.62, paint),
    tube(
      p(3.69, y + s * 0.385, 1.19),
      p(3.69, y + s * 0.409, 1.19),
      0.115,
      edge,
    ),
    tube(
      p(3.69, y + s * 0.409, 1.19),
      p(3.69, y + s * 0.432, 1.19),
      0.082,
      black,
    ),
  ]);
}
export function placedWt5(
  yaw = 0,
  chassis = false,
  phase = 0,
  m: T18Service = closed,
) {
  const anchor = {
    id: 'wt5',
    origin: p(),
    yaw,
    shapes: [],
    anchors: wt5Anchors(phase, chassis),
  };
  const parts = [
    anchor,
    ...[
      ...gear(phase, g, wt5Drive, 0.25, flatDeck),
      ...sides.map(cylinderGuard),
      ...(chassis ? [] : upper(m)),
    ].map(finish),
  ];
  return servicePose(placeAssembly({ id: 'wt5', parts }, {}), m, 'wt5', 0.134);
}
export const wt5Plates: Plaque[] = [
  ['cab', -2.46, 1.5, 2.565, { text: 'T5', paint: PLATE_COLOR, height: 0.158 }],
  ['cab', -2.46, 1.5, 2.255, { text: '', serial: true, height: 0.16 }],
];
export function wt5Signs(
  obj: Container,
  angle: number,
  side: boolean,
  number = 'T 5 · 1205',
) {
  addLocoPlates(obj, wt5Plates, number, { angle, side });
}
