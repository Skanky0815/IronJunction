import { deck, tank, bunker, rearWall, rearParts } from './vib-body';
import { VIB as g } from '../shared/vib-geometry';
import { T161 } from '../shared/t161-geometry';
import { point as p, placeAssembly, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { closed, servicePose, type T18Service } from './t18-service';
import { frontFittings, doorShapes, cylinderCover } from './vib-front';
import { steamDome } from './t161-boiler';
import { part, sides, gear, black, olive } from './vic-gear';
import { body, waterHatch, trim } from './vic-body';
import { lamps, upperFrontLamp, rearLampMounts } from './vic-model';
import {
  vibAnchors,
  waterHinge,
  vibDrive,
  doorX,
  lampShift,
  lampLift,
} from './vib-anchors';

import { PLATE_COLOR } from './loco-plates';
import { addLocoPlates, type Plaque } from './loco-plate-lettering';
import type { Container } from './scene';

const z = g.boilerZ;
function dome(x: number) {
  return part(
    'dome:' + x,
    steamDome().shapes.map((q) => ({ ...q, color: olive })),
    p(x - 1.71, 0, z - T161.boilerZ),
  );
}
function boiler() {
  return part('boiler', [
    tube(p(-1.79, 0, z), p(3.12, 0, z), 0.72, olive),
    box(-1.79, -0.67, 1.65, 1.23, 1.34, 0.9, black),
    ...[-0.46, 1.59, 3.02].map((x) =>
      tube(p(x, 0, z), p(x + 0.045, 0, z), 0.735, black),
    ),
    tube(p(g.sand.x, 0, 3.16), g.sand, 0.33, olive),
    tube(p(0.65, 0, 3.57), p(2.56, 0, 3.57), 0.107, olive),
    ...[1.42, 1.76].flatMap((x) => [
      tube(p(x, 0, 3.24), p(x, 0, 3.45), 0.061, black),
      tube(p(x - 0.085, 0, 3.43), p(x + 0.085, 0, 3.43), 0.044, 0xb49256),
    ]),
    tube(p(g.valve.x, 0, 3.8), g.valve, 0.059, 0xb49256),
    ...sides.flatMap((s) => [
      ...[-1.52, 0.68, 2.52, 4.24].map((x) =>
        tube(p(x, s * 0.52, 3.02), p(x, s * 0.766, 3.02), 0.019, black),
      ),
      tube(p(-1.74, s * 0.766, 3.02), p(4.29, s * 0.766, 3.02), 0.023, black),
    ]),
  ]);
}
function smoke() {
  const x = g.chimney.x;
  return part('smokebox', [
    tube(p(3.09, 0, z), p(4.35, 0, z), 0.79, black),
    tube(p(4.3, 0, z), p(4.35, 0, z), 0.838, black),
    box(3.17, -0.61, 1.46, 1.14, 1.22, 1.06, black),
    ...frontFittings(),
    tube(p(x, 0, 3.29), p(x, 0, 3.47), 0.286, black),
    tube(p(x, 0, 3.46), p(x, 0, 4.11), 0.205, black),
    tube(p(x, 0, 4.09), g.chimney, 0.236, black),
  ]);
}
function shift(a: Part, x: number, dz = 0): Part {
  return { ...a, origin: p(a.origin.x + x, a.origin.y, a.origin.z + dz) };
}
function cabPosition(a: Part) {
  if (a.id === 'vic:bunker') return a;
  if (a.id === 'vic:hatch:sand')
    return shift(a, g.sand.x - 0.14, g.sand.z - 4.16);
  if (a.id === 'vic:hatch:coal') return shift(a, g.cabOffset, g.coal.z - 3.058);
  return shift(a, g.cabOffset);
}
function smallPlate(s: number) {
  return [
    ...trim(1.485 * s, [
      [-3.4, 1.73],
      [-2.24, 1.73],
      [-2.24, 2.77],
      [-3.4, 2.77],
    ]),
    box(-2.87, s * 1.498 - 0.017, 1.96, 0.32, 0.034, 0.08, 0xb9a177),
  ];
}
function upper(m: T18Service) {
  return [
    ...body(m, false, bunker, smallPlate, rearWall).map(cabPosition),
    ...sides.flatMap((s) => [
      tank(s),
      ...waterHatch(s, m.water, waterHinge(s)),
      shift(lamps(s), lampShift(s, 1), lampLift(s, 1)),
    ]),
    boiler(),
    dome(0.65),
    dome(2.56),
    smoke(),
    shift(upperFrontLamp(), lampShift(1, 0), lampLift(1, 0)),
    ...rearLampMounts().map((a) => shift(a, g.cabOffset)),
    {
      ...part('smokebox-door', doorShapes(), p(doorX, 0, z - T161.boilerZ)),
      anchors: { hinge: T161.doorHinge },
    },
  ];
}
function finish(a: Part): Part {
  return { ...a, id: a.id.replace(/^vic:/, 'vib:'), parent: 'vib' };
}
export function placedVib(
  yaw = 0,
  chassis = false,
  phase = 0,
  m: T18Service = closed,
) {
  const anchor = {
    id: 'vib',
    origin: p(),
    yaw,
    shapes: [],
    anchors: vibAnchors(phase, chassis),
  };
  const parts = [
    anchor,
    ...[
      ...gear(phase, g, vibDrive, g.cabOffset, deck, rearParts),
      ...sides.map(cylinderCover),

      ...(chassis ? [] : upper(m)),
    ].map(finish),
  ];
  return servicePose(placeAssembly({ id: 'vib', parts }, {}), m, 'vib', 0.134);
}
export const vibPlates: Plaque[] = [
  [
    'cab',
    -2.24,
    1.5,
    2.565,
    { text: 'VI b', paint: PLATE_COLOR, height: 0.158 },
  ],
  ['cab', -2.24, 1.5, 2.255, { text: '', serial: true, height: 0.16 }],
];
export function vibSigns(
  obj: Container,
  angle: number,
  side: boolean,
  number = 'VI b · 279',
) {
  addLocoPlates(obj, vibPlates, number, { angle, side });
}
