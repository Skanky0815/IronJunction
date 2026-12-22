import { point, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { bulkCargo } from './cargo-loads';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1],
  green = 0x3b5842,
  iron = 0x2c342e,
  edge = 0x495346;
export function bay313Parts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const h = s.halfDeck,
    shift = s.bodyShift;
  return [
    part('bay313:frame', ostbahnFrame(s)),
    floor(s),
    ...sides.flatMap((d) => [
      part(
        'bay313:end:' + d,
        endFittings(
          d,
          false,
          true,
          s.cab && d > 0 ? 'none' : { x: 0.038, y: 1.21 },
        ),
        point(flatFrameEnd(s, d)),
      ),
      part('bay313:head:' + d, head(d), point(d * h - shift, 0, s.floor)),
      part('bay313:side:' + d, wall(d, h), point(-shift, d * 1.262, s.floor)),
      ...sides.map((e) => door(d, e, s)),
    ]),
    ...(s.cab ? ostbahnCab(s) : []),
    ...cargo(s, load),
  ];
}
function floor(s: FlatWagonSpec) {
  const { halfDeck: h, bodyShift: shift } = s;
  return part(
    'bay313:floor',
    [box(-h, -1.255, -0.04, 2 * h, 2.51, 0.04, 0x929891, 'wagonInteriorWood')],
    point(-shift, 0, s.floor),
  );
}
export function ostbahnFrame(s: FlatWagonSpec) {
  const beam = flatFrameEnd(s, 1),
    h = s.halfDeck + s.bodyShift;
  return [
    ...sides.flatMap((d) => [
      box(-beam, d * 1.075 - 0.03, 0.9, 2 * beam, 0.06, 0.26, iron),
      ...[0.9, 1.126].map((z) =>
        box(-beam, d * 1.095 - 0.075, z, 2 * beam, 0.15, 0.034, edge),
      ),
      box(-h, d * 1.231 - 0.04, 1.092, 2 * h, 0.08, 0.105, iron),
    ]),
    ...[0.102 - beam, -s.axleBase / 2, 0, s.axleBase / 2, beam - 0.102].map(
      (x) => box(x - 0.055, -1.24, 0.961, 0.11, 2.48, 0.199, iron),
    ),
  ];
}
function head(d: number) {
  return [
    box(d * 0.007 - 0.007, -1.255, 0, 0.014, 2.51, 0.8, green, 'cabMetal'),
    ...[0, 0.745].map((z) =>
      box(d * 0.034 - 0.025, -1.28, z, 0.05, 2.56, 0.055, iron),
    ),
    ...[-1.22, -0.51, 0.51, 1.22].map((y) =>
      box(d * 0.037 - 0.03, y - 0.039, 0, 0.06, 0.078, 0.75, iron),
    ),
  ];
}
function wall(d: number, h: number) {
  const w = h - 0.75;
  return sides.flatMap((e) => {
    const x = e > 0 ? 0.75 : -h;
    return [
      box(x, -0.007, 0, w, 0.014, 0.8, green, 'cabMetal'),
      ...[0, 0.752].map((z) =>
        box(x, d * 0.023 - 0.022, z, w, 0.044, 0.048, iron),
      ),
      ...[0.79, 1.56, h - 0.64, h - 0.036].flatMap((u) => [
        box(e * u - 0.035, d * 0.032 - 0.027, 0, 0.07, 0.054, 0.76, iron),
        box(e * u - 0.022, d * 0.062 - 0.006, 0.03, 0.044, 0.012, 0.7, edge),
        ...[0.086, 0.389, 0.688].map((z) =>
          box(
            e * u - 0.012,
            d * 0.071 - 0.006,
            z,
            0.024,
            0.012,
            0.024,
            0x747566,
          ),
        ),
      ]),
    ];
  });
}
function door(d: number, e: number, s: FlatWagonSpec): Part {
  const x = e > 0 ? -0.748 : 0,
    y = -d * 0.078;
  const shapes = [
    box(x, y - 0.009, 0, 0.748, 0.018, 0.8, green, 'cabMetal'),
    ...[0, 0.75].map((z) =>
      box(x, y + d * 0.026 - 0.02, z, 0.748, 0.04, 0.05, iron),
    ),
    ...[0.035, 0.71].map((u) =>
      box(-e * u - 0.03, y + d * 0.029 - 0.019, 0, 0.06, 0.038, 0.8, iron),
    ),
    ...[0.16, 0.58].flatMap((z) => [
      box(e > 0 ? -0.46 : 0, y + d * 0.054 - 0.015, z, 0.46, 0.03, 0.05, edge),
      tube(point(0, 0, z - 0.045), point(0, 0, z + 0.095), 0.027, iron),
    ]),
    box(-e * 0.68 - 0.034, -0.022, 0.315, 0.068, 0.044, 0.17, edge),
  ];
  return {
    ...part(
      'bay313:door:' + d + ':' + e,
      shapes,
      point(e * 0.75 - s.bodyShift, d * 1.34, s.floor),
    ),
    drive: 'bayDoor:' + d + ':' + e,
    anchors: { hinge: point(), handle: point(-e * 0.68, 0, 0.4) },
  };
}
function cargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (typeof load === 'string' || load.bulk !== 'coal' || load.fill <= 0)
    return [];
  const bed = {
    halfLength: s.halfDeck - 0.018,
    halfWidth: 1.233,
    floor: s.floor + 0.002,
    heapBase: 1.87,
    clamp: { x: s.halfDeck - 0.025, y: 1.22 },
  };
  return bulkCargo(bed, 'coal', load.fill, part).map((p) => ({
    ...p,
    origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
  }));
}
export function ostbahnCab(s: FlatWagonSpec): Part[] {
  const lower = s.gable ? 0.102 : 0;
  const parts = cabParts(lower);
  if (!s.gable) return parts;
  return parts.map((p) => ({
    ...p,
    id: p.id.replace('bay313', 'bay309'),
    origin: point(p.origin.x - 0.3, p.origin.y, p.origin.z + 0.002),
  }));
}
function cabParts(lower: number) {
  return [
    part('bay313:platform', [
      box(3.07, -1.245, 1.16, 0.795, 2.49, 0.04, 0x8c785a, 'wagonInteriorWood'),
      box(3.8, -1.245, 1.117, 0.067, 2.49, 0.055, iron),
      ...[-0.11, 1.17].map((y) =>
        tube(point(3.83, y, 1.19), point(3.83, y, 2.15), 0.023, iron),
      ),
      ...[1.66, 2.15].map((z) =>
        tube(point(3.83, -0.11, z), point(3.83, 1.17, z), 0.022, iron),
      ),
      tube(point(3.18, 1.24, 1.16), point(3.18, 1.24, 2.16), 0.024, iron),
      tube(point(3.755, -0.16, 1.18), point(3.755, -0.16, 2.15), 0.028, iron),
      tube(point(3.755, -0.31, 2.15), point(3.755, 0.035, 2.15), 0.022, edge),
    ]),
    part('bay313:cab', cabWalls(lower), point(3.14, -1.17, 1.2)),
    brakeCabInterior(
      'flat:brake-cab-interior',
      'flat',
      point(3.44, -0.58, 1.2),
      0,
      point(0.315, 0.42, 0.95),
    ),
  ];
}
function cabWalls(lower: number) {
  return [
    ...sides.flatMap((d) => cabEnd(d > 0 ? 0.665 : 0, lower)),
    box(0.04, 0, 0, 0.625, 0.04, 1.095, green, 'coachPaint'),
    box(0.04, 0, 1.755, 0.625, 0.04, 0.17 - lower, green, 'coachPaint'),
    ...[0.04, 0.58].map((x) => box(x, 0, 1.095, 0.085, 0.04, 0.66, iron)),
    ...brakeCabGlass(point(0.125, 0.02, 1.095), 0.455, 0.66, 'y'),
    box(-0.065, -0.075, 1.925 - lower, 0.835, 1.255, 0.075, 0x30332e),
    box(-0.025, 1.065, 1.81 - lower, 0.755, 0.046, 0.115, iron),
    ...[0, 0.665].map((x) =>
      box(x, 1.053, 0, 0.045, 0.045, 1.82 - lower, iron),
    ),
  ];
}
function cabEnd(x: number, lower: number) {
  return [
    box(x, 0, 0, 0.04, 1.08, 1.095, green, 'coachPaint'),
    box(x, 0, 1.755, 0.04, 1.08, 0.17 - lower, green, 'coachPaint'),
    ...[0, 0.89].map((y) =>
      box(x, y, 1.095, 0.04, 0.19, 0.66, green, 'coachPaint'),
    ),
    ...[1.06, 1.755].map((z) =>
      box(x - 0.012, 0.16, z, 0.064, 0.76, 0.035, iron),
    ),
    ...[0.16, 0.89].map((y) =>
      box(x - 0.012, y, 1.095, 0.064, 0.03, 0.66, iron),
    ),
    ...brakeCabGlass(point(x + 0.02, 0.19, 1.095), 0.7, 0.66, 'x'),
  ];
}
export function bay313Plates(s: FlatWagonSpec, number?: string): WagonPlate[] {
  const serial =
    number?.replace(/^O\s+/, '').trim() || (s.cab ? 'Re 54 578' : 'Re 54 498');
  const plate = (x: number) => ({
    x: x - s.bodyShift,
    reverseX: -x - s.bodyShift,
    y: 1.273,
    ink: 0xf2d387,
  });
  const x = (s.halfDeck + 0.92) / 2;
  return [
    {
      ...plate(-x),
      z: 1.73,
      height: 0.22,
      mark: 'bayern',
      caption: { district: '', lines: ['K.Bay.Sts.B.', serial], size: 0.087 },
    },
    {
      ...plate(x),
      z: 1.62,
      height: 0,
      mark: null,
      caption: { district: '', lines: ['O', '10 000 kg'], size: 0.095 },
    },
  ];
}
