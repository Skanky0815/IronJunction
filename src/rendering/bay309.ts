import { point, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
import { box, tube, surface } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { bulkCargo } from './cargo-loads';
import { planks, post, headPlanks, bay310Plates } from './bay310';
import { ostbahnFrame, ostbahnCab } from './bay313';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1],
  iron = 0x29302a,
  edge = 0x42493e,
  leaf = 0.915,
  wallY = 1.2325;
export function bay309Parts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const h = s.halfDeck,
    shift = s.bodyShift,
    origin = point(-shift, 0, s.floor);
  return [
    part('bay309:frame', ostbahnFrame(s)),
    ...deck(h, origin),
    ...ends(s),
    ...(s.cab ? ostbahnCab(s) : []),
    ...cargo(s, load),
  ];
}
function deck(h: number, origin: ReturnType<typeof point>) {
  return [
    part(
      'bay309:floor',
      [box(-h, -1.21, -0.04, 2 * h, 2.42, 0.04, 0x929891, 'wagonInteriorWood')],
      origin,
    ),
    part(
      'bay309:ridge',
      [
        box(-h - 0.045, -0.048, 1.798, 2 * h + 0.09, 0.096, 0.1, 0x756449),
        ...sides.map((d) =>
          box(
            d * (h - 0.012) - 0.038,
            -0.054,
            1.789,
            0.076,
            0.108,
            0.107,
            iron,
          ),
        ),
      ],
      origin,
    ),
  ];
}
function ends(s: FlatWagonSpec) {
  const { halfDeck: h, bodyShift: shift } = s;
  return sides.flatMap((d) => [
    part(
      'bay309:end:' + d,
      endFittings(
        d,
        false,
        true,
        s.cab && d > 0 ? 'none' : { x: 0.038, y: 1.21 },
      ),
      point(flatFrameEnd(s, d)),
    ),
    part(
      'bay309:head:' + d,
      head(d),
      point(d * (h + 0.0225) - shift, 0, s.floor),
    ),
    part('bay309:side:' + d, wall(d, h), point(-shift, d * wallY, s.floor)),
    ...sides.map((e) => door(d, e, s)),
  ]);
}
function wall(d: number, h: number) {
  const w = h - leaf;
  return sides.flatMap((e) => {
    const x = e > 0 ? leaf : -h;
    return [
      ...planks(1.1, w, x, d),
      ...[0, 1.06].map((z) => box(x, -0.031, z, w, 0.062, 0.04, edge)),
      ...[leaf + 0.05, leaf + w * 0.26, h - w * 0.26, h - 0.028].flatMap((u) =>
        post(e * u, d, 1.1),
      ),
    ];
  });
}
function head(d: number) {
  return [
    ...headPlanks(d, 1.1),
    ...sides.flatMap((side) => gableFace(side, side === d)),
    box(-0.035, -1.253, 1.059, 0.07, 2.506, 0.041, edge),
    box(d * 0.045 - 0.023, -0.043, 0, 0.046, 0.086, 1.798, iron),
    ...sides.flatMap((e) => [
      box(
        d * 0.045 - 0.023,
        e * 1.204 - 0.038,
        -0.032,
        0.046,
        0.076,
        1.14,
        iron,
      ),
      box(d * 0.045 - 0.023, e * 0.59 - 0.036, 0, 0.046, 0.072, 1.446, iron),
      tube(point(0, 0, 1.798), point(0, e * 1.247, 1.1), 0.033, edge),
      tube(
        point(d * 0.042, 0, 0.065),
        point(d * 0.042, e * 1.2, 1.063),
        0.022,
        edge,
      ),
    ]),
  ];
}
function gableFace(side: number, outside: boolean) {
  const corner = (row: number, end: number) =>
    point(side * 0.0225, end * 1.24 * (1 - row / 5), 1.1 + (row * 0.698) / 5);
  return Array.from({ length: 5 }, (_, i) =>
    surface(
      [
        corner(i, -side),
        corner(i, side),
        corner(i + 1, side),
        ...(i === 4 ? [] : [corner(i + 1, -side)]),
      ],
      outside ? (i % 2 ? 0x405d47 : 0x38533e) : 0x929891,
      outside ? 'coachPaint' : 'wagonInteriorWood',
    ),
  );
}
function door(d: number, e: number, s: FlatWagonSpec): Part {
  const x = e > 0 ? -leaf : 0,
    y = -d * 0.082;
  const shapes = [
    ...planks(1.1, leaf, x, d, y),
    ...[0.015, 1.025].map((z) =>
      box(x, y + d * 0.037 - 0.017, z, leaf, 0.034, 0.06, iron),
    ),
    ...[0.038, leaf - 0.04].map((u) =>
      box(-e * u - 0.03, y + d * 0.04 - 0.02, 0, 0.06, 0.04, 1.1, edge),
    ),
    ...[0.19, 0.85].flatMap((z) => [
      box(e > 0 ? -0.63 : 0, y + d * 0.06 - 0.014, z, 0.63, 0.028, 0.052, iron),
      tube(point(0, 0, z - 0.04), point(0, 0, z + 0.096), 0.027, edge),
    ]),
    box(-e * 0.866 - 0.03, -0.024, 0.46, 0.06, 0.048, 0.19, iron),
    box(-e * 0.81 - 0.09, d * 0.026 - 0.015, 0.54, 0.18, 0.03, 0.042, edge),
  ];
  return {
    ...part(
      'bay309:door:' + d + ':' + e,
      shapes,
      point(e * leaf - s.bodyShift, d * (wallY + 0.082), s.floor),
    ),
    drive: 'bayDoor:' + d + ':' + e,
    anchors: { hinge: point(), handle: point(-e * 0.81, d * 0.026, 0.56) },
  };
}
function cargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (
    typeof load === 'string' ||
    load.fill <= 0 ||
    !(load.bulk === 'coal' || load.bulk === 'gravel')
  )
    return [];
  const bed = {
    halfLength: s.halfDeck - 0.01,
    halfWidth: 1.2,
    floor: s.floor + 0.002,
    heapBase: load.bulk === 'coal' ? 2.035 : 1.63,
    clamp: { x: s.halfDeck - 0.02, y: 1.19 },
  };
  return bulkCargo(bed, load.bulk, load.fill, part).map((p) => ({
    ...p,
    origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
  }));
}
export function bay309Plates(s: FlatWagonSpec, number?: string): WagonPlate[] {
  const x = (leaf + s.halfDeck) / 2;
  return bay310Plates(false, number || (s.cab ? 'Re 52 315' : 'Re 52 175')).map(
    (p) => ({
      ...p,
      x: Math.sign(p.x) * x - s.bodyShift,
      reverseX: -Math.sign(p.x) * x - s.bodyShift,
      y: 1.262,
    }),
  );
}
