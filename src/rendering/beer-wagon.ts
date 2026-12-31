import { beerDimensions } from '../shared/beer-wagon';
import { beerAnchors, beerSockets } from './beer-wagon-anchors';
import {
  beerMovingParts,
  beerStill,
  type BeerMotion,
  iceWell,
} from './beer-wagon-motion';
import { g10BrakeCab } from './g10-brake-cab';
import { endFittings } from './goods-wagon-frame';
import { wagonAxle } from './goods-wagon-running-gear';
import { wagonPart } from './goods-wagon-primitives';
import {
  placeAssembly,
  point,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const sides = [-1, 1];
const ivory = 0xfffbee,
  trim = 0xe6e3d6,
  iron = 0x252928;
type Size = ReturnType<typeof beerDimensions>;

function frame({ end }: Size, cab: boolean) {
  return [
    wagonPart('frame', [
      box(-end, -1.34, 1.13, 2 * end, 2.68, 0.105, cab ? iron : trim),
      ...sides.map((s) =>
        box(-end, s * 1.14 - 0.075, 0.92, end * 2, 0.15, 0.23, iron),
      ),
      ...[-2, 0, 2].map((x) =>
        box(x - 0.07, -1.16, 0.99, 0.14, 2.32, 0.14, iron),
      ),
    ]),
    ...sides.map((s) =>
      wagonPart(
        'end:' + s,
        endFittings(s, false, !cab || s < 0, { x: -0.06, y: 1.32 }),
        point(s * end),
      ),
    ),
  ];
}

function cabParts(end: number) {
  return g10BrakeCab(true).map((p) => ({
    ...p,
    origin: point(p.origin.x + end - 4.3, p.origin.y, p.origin.z),
    shapes: p.shapes.map((shape) => {
      if (shape.material === 'wagonCabWood')
        return { ...shape, material: 'wagonWhite' as const, color: ivory };
      if (shape.material === 'wagonRoof') return { ...shape, color: 0x858681 };
      return [0x734937, 0x684330].includes(shape.color)
        ? { ...shape, color: 0xa7a699 }
        : shape;
    }),
  }));
}

function planks(s: number, start: number, width: number, cab: boolean) {
  const lines = cab ? 14 : Math.round(width / 0.13);
  const y = s * 1.354;
  return Array.from({ length: lines - 1 }, (_, i) => {
    const t = (i + 1) / lines;
    const x = cab ? start : start + width * t,
      z = cab ? 1.235 + 2.2 * t : 1.235;
    const w = cab ? width : 0.009,
      h = cab ? 0.009 : 2.2;
    const corners = [
      point(x, y, z + h),
      point(x + w, y, z + h),
      point(x + w, y, z),
      point(x, y, z),
    ];
    return surface(s > 0 ? corners : corners.reverse(), 0xcccbbf);
  });
}

function sideWall(s: number, half: number, cab: boolean) {
  const posts = cab ? [0.69, 1.53, 2.37, half - 0.045] : [half - 0.045];
  const y = s * 1.38;
  return [
    ...[-half, 0.51].flatMap((x) => [
      box(x, s * 1.3 - 0.05, 1.235, half - 0.51, 0.1, 2.2, ivory, 'wagonWhite'),
      ...planks(s, x, half - 0.51, cab),
    ]),
    ...doorFrame(s),
    ...doorStep(s),
    ...[1.235, 3.36].map((z) =>
      box(-half, y - 0.04, z, half * 2, 0.08, 0.075, trim),
    ),
    ...sides.flatMap((k) =>
      posts.map((x) =>
        box(k * x - 0.045, y - 0.045, 1.12, 0.09, 0.09, 2.32, trim),
      ),
    ),
    box(-s * (half - 0.47) - 0.305, y - 0.02, 1.47, 0.61, 0.04, 0.5, iron),
    ...sides.flatMap((k) => handrail(k, s, half, cab)),
  ];
}
function handrail(k: number, s: number, half: number, cab: boolean) {
  const y = s * 1.46,
    x = k * (half - 0.1);
  if (!cab)
    return [
      tube(point(x, y, 1.34), point(x, y, 2.04), 0.019, iron),
      ...[1.34, 2.04].map((z) =>
        tube(point(x, s * 1.35, z), point(x, y, z), 0.02, iron),
      ),
    ];
  return [
    tube(point(k * 0.74, y, 2.09), point(x, y, 2.09), 0.018, iron),
    ...[k * 0.74, k * 1.53, k * 2.37, x].map((u) =>
      tube(point(u, y, 2.09), point(u, s * 1.34, 2.09), 0.026, iron),
    ),
  ];
}

function doorStep(s: number) {
  return [
    box(-0.64, s * 1.36 - 0.16, 0.86, 1.28, 0.32, 0.052, 0x606259),
    ...sides.map((k) =>
      box(k * 0.46 - 0.03, s * 1.27 - 0.04, 0.88, 0.06, 0.08, 0.32, iron),
    ),
  ];
}

function roofSheet(
  x: number,
  y: number,
  z: number,
  h: number,
  color: number,
  cab: boolean,
) {
  return box(
    -x - 0.055,
    -y,
    z,
    2 * x + 0.11,
    2 * y,
    h,
    color,
    cab ? 'wagonRoof' : 'roofingFelt',
  );
}
function roof(half: number, cab: boolean) {
  const metal = cab ? 0x878a85 : 0x393d3f;
  const cap = half - (cab ? 0.16 : 0);
  return [
    roofSheet(half, 1.47, 3.435, 0.075, metal, cab),
    box(-cap, -0.77, 3.51, cap * 2, 1.54, 0.395, ivory, 'wagonWhite'),
    roofSheet(cap, 0.834, 3.905, 0.055, metal, cab),
    ...sides.map((s) =>
      box(
        -half - 0.055,
        s * 1.46 - 0.02,
        3.414,
        half * 2 + 0.11,
        0.04,
        0.064,
        metal,
      ),
    ),
  ];
}
function endTread(end: number, y: number, z: number, width: number) {
  const x = end * 0.105;
  return [
    box(x - 0.115, y - width / 2, z - 0.045, 0.23, width, 0.045, iron),
    ...sides.map((k) =>
      box(
        x - 0.085,
        y + k * (width / 2 - 0.055) - 0.023,
        z - 0.13,
        0.17,
        0.046,
        0.09,
        iron,
      ),
    ),
  ];
}

function roofGrips(end: number, s: number) {
  const at = (x: number, y: number, z: number) => point(end * x, s * y, z);
  const foot = at(0.115, 1.17, 2.38);
  const top = at(0.115, 0.72, 3.54);
  const bend = at(0.055, 0.68, 3.64);
  const rod = (a: Vec3, b: Vec3) => tube(a, b, 0.021, iron);
  return [
    rod(at(0, 1.17, 2.38), foot),
    rod(foot, top),
    rod(top, bend),
    rod(bend, at(-0.12, 0.68, 3.64)),
    rod(at(-0.12, 0.68, 3.64), at(-0.12, 0.68, 3.49)),
    rod(at(0, 0.82, 3.28), at(0.115, 0.82, 3.28)),
  ];
}

function endAccess(end: number) {
  return [
    ...endTread(end, 0, 3.02, 1.29),
    ...endTread(end, 0, 2.59, 1.52),
    ...sides.flatMap((s) => [
      ...endTread(end, s * 0.65, 2.18, 0.39),
      ...endTread(end, s * 0.95, 1.78, 0.35),
      ...endTread(end, s * 1.04, 1.39, 0.31),
      box(end * 0.048 - 0.05, s * 0.58 - 0.04, 2.17, 0.1, 0.08, 0.85, iron),
      tube(
        point(end * 0.04, s * 0.91, 1.76),
        point(end * 0.04, s * 1.08, 1.36),
        0.042,
        iron,
      ),
      ...roofGrips(end, s),
    ]),
  ];
}

function body({ center, half }: Size, cab: boolean) {
  return [
    ...sides.flatMap((s) => [
      wagonPart('wall:' + s, sideWall(s, half, cab), point(center)),

      wagonPart(
        'end-wall:' + s,
        [box(-0.05, -1.25, 1.235, 0.1, 2.5, 2.2, ivory, 'wagonWhite')],
        point(center + s * (half - 0.05)),
      ),
      ...(cab && s > 0
        ? []
        : [
            wagonPart(
              'end-access:' + s,
              endAccess(s),
              point(center + s * half),
            ),
          ]),
      wagonPart('ice-well:' + s, iceWell(), point(center + s * (half - 0.95))),
    ]),
    wagonPart('roof', roof(half, cab), point(center)),
  ];
}

export function placedBeerWagon(
  cab: boolean,
  angle = 0,
  motion: BeerMotion = beerStill,
  feld = false,
) {
  const dim = beerDimensions(cab);
  const shared: Part[] = [
    ...sides.flatMap((s, i) =>
      wagonAxle((s * dim.base) / 2, i, cab, motion.wheel),
    ),
    ...beerSockets(cab),
    ...beerMovingParts(cab, motion),
    ...frame(dim, cab),
    ...body(dim, cab),
    ...(cab ? cabParts(dim.end) : []),
  ];
  if (feld) feldFinish(shared);
  const id = 'beer';
  const parts: Part[] = [
    { id, origin: point(), shapes: [], anchors: beerAnchors(cab) },
    ...shared.map((p) => ({ ...p, id: p.id.replace('g10', id), parent: id })),
  ];
  return placeAssembly({ id, parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function feldFinish(parts: Part[]) {
  for (const p of parts) {
    if (p.id === 'g10:frame' || p.id.startsWith('g10:end:'))
      p.shapes = p.shapes.map((shape) =>
        [iron, 0x363d31, 0x343c32].includes(shape.color)
          ? { ...shape, color: trim }
          : shape,
      );
  }
}
function doorFrame(s: number) {
  return [
    ...[1.235, 3.28].map((z) =>
      box(
        -0.51,
        s * 1.3 - 0.05,
        z,
        1.02,
        0.1,
        z < 2 ? 0.105 : 0.155,
        ivory,
        'wagonWhite',
      ),
    ),
    ...sides.map((k) =>
      box(k * 0.535 - 0.025, s * 1.37 - 0.046, 1.29, 0.05, 0.092, 2.04, trim),
    ),
    ...[1.29, 3.28].map((z) =>
      box(-0.51, s * 1.37 - 0.046, z, 1.02, 0.092, 0.05, trim),
    ),
  ];
}
