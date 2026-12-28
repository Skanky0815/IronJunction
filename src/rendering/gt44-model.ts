import { servicePose } from './dxi-model';
import { tiltT11Part } from './t11-hinge';
import { locoIdentity } from './loco-plates';
import { boilerPipes, sandPipe } from './gt44-pipes';
import { smokeboxDoor } from './gt44-front';
import { gt44Cab } from './gt44-cab';
import { GT44 } from '../shared/gt44-geometry';
import { GT44_PAINT as b, linedPanel } from './gt44-paint';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { part, chassis, sides, gt44Anchors } from './gt44-gear';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';

const { black, green } = b;
const paint = 'locomotivePaint';
function boiler() {
  const ring = (x: number, l: number, r: number, color: number) =>
    tube(p(x, 0, 2.77), p(x + l, 0, 2.77), r, color, paint);
  return part('boiler', [
    ring(-3.26, 8.24, 0.927, green),
    ring(4.98, 1.98, 0.95, green),
    ring(6.955, 0.051, 0.947, black),
    ...[-3.14, -1.69, -0.23, 1.22, 2.68, 4.14, 4.94, 6.86].flatMap((x) => [
      ring(x, 0.055, x < 4.9 ? 0.945 : 0.966, b.shadow),
      ring(x + 0.017, 0.021, x < 4.9 ? 0.948 : 0.97, b.steel),
    ]),
    box(-3.26, -0.85, 1.46, 1.37, 1.7, 1.32, green, paint),
    box(5.75, -0.49, 1.53, 0.6, 0.98, 0.085, black),
    box(5.81, -0.43, 1.615, 0.48, 0.86, 0.585, black, paint),
    ...sides.flatMap(boilerPipes),
  ]);
}
function dome(name: string, x: number, top: number, r: number) {
  const stack = name === 'chimney',
    color = stack ? b.roof : green;
  const ring = (a: number, z: number, w: number, tint: number) =>
    tube(p(x, 0, a), p(x, 0, z), w, tint, paint);
  return part(name, [
    ring(3.47, 3.77, r + 0.066, color),
    ring(3.77, top - 0.09, r, color),
    ring(top - 0.13, top - 0.108, r + 0.012, stack ? b.iron : b.lining),
    ring(top - 0.09, top - 0.044, r + (stack ? 0.018 : -0.02), color),
    ring(top - 0.044, top, r + (stack ? 0.036 : -0.08), color),
    ...(stack ? [ring(top, top + 0.001, r - 0.035, 0x030303)] : []),
  ]);
}
function tankFittings(s: number) {
  const at = (x: number, z: number, y = 1.48) => p(x, s * y, z);
  return [
    ...[1.74, 1.9, 2.06, 2.22].map((z) =>
      tube(at(-1.41, z, 1.45), at(-1.41, z, 1.54), 0.025, b.iron),
    ),
    tube(at(-1.5, 2.75), at(2.84, 2.75), 0.021, black),
    ...[-1.5, -0.52, 0.61, 1.74, 2.84].map((x) =>
      tube(at(x, 2.64, 1.43), at(x, 2.75), 0.02, black),
    ),
    tube(at(-3.23, 2.63, 1.08), at(-1.78, 2.26, 1.13), 0.043, b.steel),
    tube(at(-1.78, 2.26, 1.13), at(-1.64, 2.26, 1.13), 0.048, b.iron),
    tube(at(-2.51, 1.48, 1.21), at(-2.51, 2.39, 1.21), 0.135, black),
    ...[1.56, 1.95, 2.27].map((z) =>
      tube(at(-2.51, z, 1.21), at(-2.51, z + 0.07, 1.21), 0.153, b.iron),
    ),
    tube(at(-2.51, 2.39, 1.21), at(-2.51, 3.1, 1.14), 0.04, b.iron),
    tube(at(-2.51, 3.1, 1.14), at(-2.51, 3.19, 0.8), 0.04, b.iron),
  ];
}
function tank(s: number) {
  const y = s * 1.14,
    q = GT44.water(s);
  return part('tank:' + s, [
    box(-1.66, y - 0.31, 1.57, 4.66, 0.62, 1.04, green, paint),
    box(-1.68, y - 0.322, 2.61, 4.7, 0.644, 0.063, black, paint),
    box(-1.68, y - 0.322, 1.47, 4.7, 0.644, 0.1, black, paint),
    ...linedPanel(s * 1.454, -1.66, 3, 1.57, 2.61, 0.043),
    ...tankFittings(s),
    tube({ ...q, z: 2.66 }, q, 0.21, green),
    box(0.388, s * 1.464 - 0.014, 1.962, 0.564, 0.028, 0.256, b.gold),
    box(0.403, s * 1.483 - 0.005, 1.976, 0.534, 0.01, 0.228, black),
  ]);
}
function sandbox() {
  const { x, z } = GT44.sand;
  return part('sand', [
    box(x - 0.57, -0.51, 3.53, 1.14, 1.02, 0.58, green, paint),
    box(x - 0.59, -0.53, 4.11, 1.18, 1.06, 0.045, b.shadow),
    tube(p(x, 0, 4.15), p(x, 0, z - 0.04), 0.28, green),
    ...sides.flatMap(sandPipe),
  ]);
}
function deck() {
  return part('deck', [
    box(-8.17, -1.475, 1.38, 11.19, 2.95, 0.09, black, 'cabMetal'),
    ...sides.flatMap((s) => [
      box(3.02, s * 0.86 - 0.27, 2.038, 3.83, 0.54, 0.052, black, 'cabMetal'),
      ...[3.32, 4.76, 6.53].map((x) =>
        tube(p(x, s * 0.396, 1.94), p(x, s * 1.04, 2.035), 0.026, black),
      ),
    ]),
  ]);
}
const closed = { entry: 0, coal: 0, water: 0, sand: 0, door: 0, cleaning: 0 };
type Service = Partial<typeof closed> & { remaining?: number | undefined };
function hatch(id: string, q: typeof GT44.sand, r: number, opening = 0) {
  return tiltT11Part(
    part(
      'hatch:' + id,
      [
        tube(p(r, 0, -0.04), p(r), r, black),
        tube(p(r - 0.1, 0, 0.018), p(r + 0.1, 0, 0.018), 0.022, b.iron),
      ],
      p(q.x - r, q.y, q.z),
    ),
    'y',
    -opening * 1.45,
  );
}
function body(service: Service) {
  return [
    deck(),
    boiler(),
    {
      ...part('smokebox-door', smokeboxDoor()),
      anchors: { hinge: GT44.doorHinge },
    },
    ...gt44Cab(service.coal),
    ...sides.map((s) =>
      hatch('water:' + s, GT44.water(s), 0.244, service.water),
    ),
    hatch('sand', GT44.sand, 0.31, service.sand),
    ...sides.map(tank),
    sandbox(),
    dome('chimney', GT44.chimney.x, GT44.chimney.z, 0.215),
    dome('steam', -1.02, 4.02, 0.145),
    dome('valve', -1.92, 4.07, 0.34),
    part(
      'safety',
      sides.flatMap((s) => [
        tube(p(-1.92, s * 0.14, 4.07), p(-1.92, s * 0.14, 4.36), 0.069, b.gold),
        tube(p(-1.92, s * 0.14, 4.29), p(-1.92, s * 0.14, 4.34), 0.103, black),
      ]),
    ),
  ];
}
export function placedGt44(
  angle = 0,
  phase = 0,
  variant = 'model',
  bend = 0,
  service: Service = {},
) {
  const root: Part = {
    id: 'gt44',
    origin: p(),
    yaw: angle,
    shapes: [],
    anchors: gt44Anchors(phase, bend),
  };
  const parts = [root, ...chassis(phase, bend)];
  if (variant !== 'chassis') parts.push(...body(service));
  return servicePose(parts, { ...closed, ...service }, 'gt44');
}
export function gt44Labels(number = GT44.serial) {
  const { serial } = locoIdentity(number);
  return [
    [serial, 0.67, 1.492, 2.09, 0.185 * Math.min(1, 4 / serial.length)],
    [GT44.short, -3.93, 1.499, 2.45, 0.15],
    ['MAFFEI', -5.74, 1.54, 2.43, 0.104],
    ['K.Bay.Sts.B.', -3.93, 1.54, 2.18, 0.102],
  ] as const;
}
export function gt44Signs(
  obj: Container,
  angle: number,
  side: boolean,
  number?: string,
) {
  const plates = gt44Labels(number);
  const serial = plates[0][0];
  const labels = createLegends(obj, side);
  const plate = (text: string) => ({
    text,
    slots: text === serial ? serial.length : undefined,
    fill: b.lettering,
    anchor: [0.5, 0.5] as [number, number],
  });
  for (const s of sides) {
    for (const [text, x, y, z, h] of plates)
      labels.add(plate(text), wallSpec(p(x, s * y, z), angle, s, h / 32));
  }
  labels.add(
    plate(serial),
    wallSpec(p(0, 7.867, 2.526), angle + Math.PI / 2, 1, 0.19 / 32),
  );
  labels.mount();
}
