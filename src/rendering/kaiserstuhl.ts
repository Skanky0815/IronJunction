import { point, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
import { box, tube, surface } from './platform-primitives';
import { openWagonEnd } from './goods-wagon-frame';
import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { bulkCargo } from './cargo-loads';
import { ostbahnFrame } from './bay313';

const sides = [-1, 1],
  iron = 0x30332e,
  edge = 0x494941,
  wood = 0x884a3b;
const boards = [0, 1, 2, 3];
export function kaiserstuhlParts(
  s: FlatWagonSpec,
  load: FlatWagonLoad,
): Part[] {
  const h = s.halfDeck,
    shift = s.bodyShift;
  return [
    part('seg:frame', ostbahnFrame(s)),
    part(
      'seg:floor',
      [box(-h, -1.26, -0.04, h * 2, 2.52, 0.04, 0x948267, 'wagonInteriorWood')],
      point(-shift, 0, s.floor),
    ),
    ...sides.flatMap((d) => [
      fittings(s, d),
      part('seg:head:' + d, head(d), point(d * h - shift, 0, s.floor)),
      part('seg:wall:' + d, wall(d, h), point(-shift, d * 1.28, s.floor)),
      ...sides.map((e) => door(d, e, shift)),
    ]),
    ...(s.cab ? brakeHouse() : []),
    ...coal(s, load),
  ];
}

function head(d: number) {
  return [
    ...boards.map((i) =>
      box(
        d * 0.02 - 0.02,
        -1.3,
        i * 0.2125,
        0.04,
        2.6,
        0.209,
        wood,
        'wagonWood',
      ),
    ),
    ...[-1.24, -0.65, 0.65, 1.24].map((y) =>
      box(d * 0.058 - 0.02, y - 0.04, -0.055, 0.04, 0.08, 0.905, iron),
    ),
    box(d * 0.02 - 0.034, -1.31, 0.829, 0.068, 2.62, 0.026, edge),
  ];
}
function planks(x: number, w: number, y = 0) {
  return boards.map((i) =>
    box(x, y - 0.02, i * 0.2125, w, 0.04, 0.209, wood, 'wagonWood'),
  );
}
function wall(d: number, h: number) {
  return sides.flatMap((e) => {
    const x = e > 0 ? 0.75 : -h,
      w = h - 0.75;
    return [
      ...planks(x, w),
      box(x, -0.035, 0.828, w, 0.07, 0.027, edge),
      ...[0.79, (h + 0.75) / 2, h - 0.035].flatMap((u) => [
        box(
          e * u - 0.042,
          d * 0.043 - 0.024,
          -0.065,
          0.084,
          0.048,
          0.915,
          iron,
        ),
        ...[0.11, 0.68].map((z) =>
          box(e * u - 0.061, d * 0.07 - 0.009, z, 0.122, 0.018, 0.05, edge),
        ),
      ]),
      ...[0.19, 0.65].map((z) =>
        box(e * 0.82 - 0.15, d * 0.079 - 0.012, z, 0.3, 0.024, 0.045, iron),
      ),
    ];
  });
}
function door(d: number, e: number, shift: number): Part {
  const shapes = doorShapes(d, e);
  return {
    ...part(
      'seg:door:' + d + ':' + e,
      shapes,
      point(e * 0.75 - shift, d * 1.36, 1.2),
    ),
    drive: 'bayDoor:' + d + ':' + e,
    anchors: { hinge: point(), handle: point(-e * 0.69, 0, 0.42) },
  };
}

function brakeHouse() {
  return [
    platform(),
    part(
      'seg:house',
      [
        ...sides.flatMap((d) => cabWindow(d)),
        ...[0, 0.66].map((x) => box(x, -0.45, 0, 0.04, 0.04, 1.9, iron)),
        box(0.04, -0.45, 0, 0.62, 0.04, 1.86, wood, 'wagonCabWood'),
        box(0, 0.41, 1.69, 0.66, 0.04, 0.14, wood, 'wagonCabWood'),
        ...[0, 0.66].map((x) => box(x, 0.41, 0, 0.04, 0.04, 1.82, iron)),
        ...roof(),
      ],
      point(3.05, 0, 1.2),
    ),
    brakeCabInterior(
      'flat:brake-cab-interior',
      'flat',
      point(3.36, 0, 1.2),
      0,
      point(0.33, 0.3, 0.94),
    ),
  ];
}
function roof() {
  const a = point(-0.055, -0.53, 1.95),
    b = point(0.755, -0.53, 1.95);
  const c = point(0.755, 0.53, 1.86),
    d = point(-0.055, 0.53, 1.86);
  const lower = (p: typeof a) => point(p.x, p.y, p.z - 0.045);
  return [
    surface([a, b, c, d], iron, 'wagonRoof'),
    surface([a, d, c, b].map(lower), iron),
    ...[a, b, c, d].map((p, i) => {
      const q = [b, c, d, a][i];
      return surface([p, lower(p), lower(q), q], edge);
    }),
  ];
}
function cabWindow(d: number) {
  const x = d > 0 ? 0.66 : 0;
  return [
    ...Array.from({ length: 6 }, (_, i) =>
      box(x, -0.41, i * 0.21, 0.04, 0.82, 0.207, wood, 'wagonCabWood'),
    ),
    ...[-0.41, 0.13].map((y) =>
      box(x, y, 1.26, 0.04, 0.28, 0.4, wood, 'wagonCabWood'),
    ),
    ...brakeCabGlass(point(x + 0.02, -0.13, 1.26), 0.26, 0.4, 'x'),
    box(x, -0.41, 1.66, 0.04, 0.82, 0.16, wood, 'wagonCabWood'),
    surface(
      [
        point(x + 0.02, -0.45, 1.81),
        point(x + 0.02, 0.45, 1.81),
        point(x + 0.02, -0.45, 1.9),
      ],
      wood,
      'wagonCabWood',
    ),
  ];
}
function coal(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (typeof load === 'string' || load.bulk !== 'coal' || load.fill <= 0)
    return [];
  const bed = {
    halfLength: s.halfDeck - 0.02,
    halfWidth: 1.24,
    floor: s.floor + 0.002,
    heapBase: 1.9,
    clamp: { x: s.halfDeck - 0.03, y: 1.23 },
  };
  return bulkCargo(bed, 'coal', load.fill, part).map((p) => ({
    ...p,
    origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
  }));
}

function fittings(s: FlatWagonSpec, d: number) {
  return part(
    'seg:end:' + d,
    openWagonEnd(d, s.cab),
    point(flatFrameEnd(s, d)),
  );
}

function doorShapes(d: number, e: number) {
  const x = e > 0 ? -0.747 : 0,
    y = -d * 0.08;
  return [
    ...planks(x, 0.747, y),
    ...[0, 0.796].map((z) =>
      box(x, y + d * 0.04 - 0.021, z, 0.747, 0.042, 0.054, iron),
    ),
    ...[0.032, 0.715].map((u) =>
      box(-e * u - 0.03, y + d * 0.04 - 0.021, 0.054, 0.06, 0.042, 0.742, iron),
    ),
    ...sides.map((sign) =>
      tube(
        point(x + 0.04, -d * 0.05, 0.42 + sign * 0.35),
        point(x + 0.707, -d * 0.05, 0.42 - sign * 0.35),
        0.022,
        edge,
      ),
    ),
    ...[0.19, 0.65].map((z) =>
      tube(point(0, 0, z - 0.06), point(0, 0, z + 0.1), 0.027, iron),
    ),
    box(-e * 0.69 - 0.04, -0.023, 0.32, 0.08, 0.046, 0.2, edge),
  ];
}

function platform() {
  return part('seg:platform', [
    box(3.03, -1.26, 1.16, 0.72, 2.52, 0.04, 0x85745b, 'wagonInteriorWood'),
    ...sides.flatMap((d) => [
      tube(point(3.72, d * 1.2, 1.18), point(3.72, d * 1.2, 2.1), 0.022, iron),
      ...[1.65, 2.1].map((z) =>
        tube(point(3.72, d * 0.45, z), point(3.72, d * 1.2, z), 0.021, iron),
      ),
    ]),
  ]);
}
