import { workshopMotion } from './workshop-model';
import { brassLamp, smokeboxHandle } from './p35n-front';
import { P35N as g, p35nOffset } from '../shared/p35n-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { p35nAnchors, p35nGear, p35nLamp } from './p35n-gear';
import { p35nBody } from './p35n-body';
import {
  point as p,
  placeAssembly,
  transform,
  type Part,
  type PlacedPart,
} from './modular/assembly';
import { part, sides, trim } from './s36-gear';
import { lamp, signs } from './s36-model';
import { servicePose, sandLid, waterLid, type S36Motion } from './s36-service';
import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import { box, surface, tube } from './platform-primitives';
import { locoIdentity } from './loco-plates';
import type { Container } from './scene';

const { black, green, iron, gold } = b;
export function coal(fill = 1, shorten = 0) {
  const at = (i: number, j: number) =>
    p(
      -7.48 + shorten + (0.306 - shorten / 14) * i,
      0.224 * j,
      2.78 +
        fill *
          (0.39 +
            0.28 * Math.sin((i * Math.PI) / 14) * (1 - (j * j) / 25) +
            0.048 * Math.sin(i * 31 + j * 19)),
    );
  return Array.from({ length: 14 }, (_, i) =>
    Array.from({ length: 10 }, (_, k) => {
      const j = k - 5,
        a = at(i, j),
        c = at(i + 1, j + 1);
      return [
        surface([a, at(i + 1, j), c], b.coal, 'coal'),
        surface([a, c, at(i, j + 1)], b.coalLight, 'coal'),
      ];
    }),
  ).flat(2);
}
export function ladder(s: number, x = -8.72) {
  return [
    ...[0.94, 1.36].map((d) =>
      tube(p(x, s * d, 0.46), p(x, s * d, 3.04), 0.029, iron),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        p(x, s * 0.94, 0.46 + i * 0.33),
        p(x, s * 1.36, 0.46 + i * 0.33),
        0.025,
        iron,
      ),
    ),
    box(x - 0.126, 1.15 * s - 0.251, 0.43, 0.286, 0.502, 0.055, black),
  ];
}
function tenderSide(s: number) {
  const y = s * 1.451;
  return part('tender-side:' + s, [
    box(-7.52, s * 1.157 - 0.037, 2.757, 4.4, 0.074, 0.557, black),
    tube(p(-7.49, 1.16 * s, 3.54), p(-3.15, 1.16 * s, 3.54), 0.022, black),
    ...[-7.48, -6.03, -4.59, -3.16].flatMap((x) => [
      tube(p(x, s * 1.16, 3.29), p(x, s * 1.16, 3.54), 0.021, iron),
      surface(
        [p(x, s * 1.19, 2.77), p(x, s * 1.4, 2.77), p(x, s * 1.19, 3.307)],
        black,
      ),
    ]),
    ...trim(y, -8.428, 1.418, 5.386, 1.2, shadowLine),
    ...[-7.24, -4.28].map((x) =>
      box(x, y - 0.018, 1.323, 0.047, 0.036, 1.388, b.shadow),
    ),
    box(-6.608, y - 0.017, 1.902, 1.76, 0.034, 0.295, black),
    ...trim(s * 1.473, -6.595, 1.92, 1.73, 0.26, gold),
    ...ladder(s),
    tube(p(-2.938, y, 1.42), p(-2.938, y, 2.79), 0.029, gold),
  ]);
}
const shadowLine = 0x8c8854;
function tender(m: S36Motion) {
  return [
    part('tender', [
      box(-8.556, -1.44, 1.27, 5.65, 2.88, 1.44, green),
      box(-8.593, -1.475, 1.207, 5.747, 2.95, 0.072, black),
      box(-8.57, -1.467, 2.71, 5.69, 2.934, 0.055, black),
      box(-2.91, -1.32, 1.47, 0.37, 2.64, 0.077, black),
      ...[-7.54, -3.195].map((x) =>
        box(x, -1.19, 2.76, 0.07, 2.38, 0.554, black),
      ),
    ]),
    part('bunker', coal(m.fill)),
    ...sides.flatMap((s) => [
      tenderSide(s),
      ...waterLid(s, green, m.water, g.waterHinge(s)),
      lamp(-1, s, green, p35nLamp(-1, s)),
    ]),
  ];
}
export function movingAnchors(
  parts: PlacedPart[],
  handlePoint = smokeboxHandle,
) {
  const root = parts[0],
    anchors = root.anchors!;
  for (const q of parts) {
    const id = q.id.slice(root.id.length + 1);
    const handle = id === 'smokebox-door' ? handlePoint : q.anchors?.handle;
    if (!handle) continue;
    const { x, y, z } = q.position;
    const origin = transform(
      p(x - root.position.x, y - root.position.y, z - root.position.z),
      p(),
      -root.angle,
    );
    if (id.startsWith('entry:')) anchors['hinge:' + id] = origin;
    anchors[id === 'smokebox-door' ? 'handle:smokebox' : 'handle:' + id] =
      transform(handle, origin, q.angle - root.angle);
  }
  return parts;
}
type Motion = S36Motion & { entry?: number };
export function opening(m: Motion) {
  return m.cleaning
    ? workshopMotion(m.cleaning, 11 - m.cleaning).opening
    : (m.entry ?? 0);
}
type AssemblySpec = {
  id: string;
  offset: typeof p35nOffset;
  anchors: typeof p35nAnchors;
  gear: typeof p35nGear;
  body: typeof p35nBody;
  frontLamp: typeof brassLamp;
  tender: typeof tender;
  sandHinge: typeof g.sandHinge;
  doorHinge: typeof g.doorHinge;
  handle: typeof smokeboxHandle;
};
function upperParts(spec: AssemblySpec, m: Motion, unit?: S36Unit) {
  const { body, frontLamp, tender, sandHinge } = spec;
  return [
    ...(unit === 'tender'
      ? []
      : [
          ...body(opening(m)),
          sandLid(green, m.sand, sandHinge),
          ...sides.map(frontLamp),
        ]),
    ...(unit === 'engine' ? [] : tender(m)),
  ];
}
function assembleTender(root: Part, parts: Part[]) {
  const id = root.id;
  const member = (q: Part) => ({
    ...q,
    id: q.id.replace(/^s36:/, id + ':'),
    parent: id,
  });
  return placeAssembly({ id, parts: [root, ...parts.map(member)] }, {});
}
export function tenderModel(spec: AssemblySpec) {
  return (
    yaw = 0,
    chassis = false,
    phase = 0,
    m: Motion = {},
    unit?: S36Unit,
  ) => {
    const { id, offset, anchors, gear, doorHinge, handle } = spec;
    const bogies = m.bogies ?? {};
    const root: Part = {
      id,
      origin: transform(p(unit ? offset(unit) : 0), p(), yaw),
      yaw,
      shapes: [],
      anchors: anchors(phase, chassis, bogies),
    };
    const parts = gear(phase, bogies, unit);
    if (!chassis) parts.push(...upperParts(spec, m, unit));
    const assembly = assembleTender(root, parts);
    return movingAnchors(servicePose(assembly, m, id, doorHinge), handle);
  };
}
export const placedP35n = tenderModel({
  id: 'p35n',
  offset: p35nOffset,
  anchors: p35nAnchors,
  gear: p35nGear,
  body: p35nBody,
  frontLamp: brassLamp,
  tender,
  sandHinge: g.sandHinge,
  doorHinge: g.doorHinge,
  handle: smokeboxHandle,
});
export function p35nPlates(number = g.serial) {
  return [
    ['K.BAY.STS.B.', -5.73, 1.48, 2.049, 1.59, 0.184],
    [g.short, -1.074, 1.52, 2.374, 0.635, 0.141],
    [locoIdentity(number).serial, -1.074, 1.52, 2.172, 0.51, 0.155],
    ['MAFFEI', 6.56, 1.531, 1.275, 0.443, 0.085],
  ] as const;
}
export function p35nSigns(
  obj: Container,
  angle: number,
  side: boolean,
  unit?: S36Unit,
  number?: string,
) {
  signs(obj, angle, side, unit, p35nPlates(number), g);
}
