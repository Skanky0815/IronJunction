import { point as p, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  FLAT_RED as red,
  FLAT_BLACK as iron,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
import { animal } from './village-livestock';
import { wagonInteriorPlank } from './wagon-interior-style';
import { box, surface, tube } from './platform-primitives';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { ostbahnFrame } from './bay313';
import { openWagonEnd } from './goods-wagon-frame';
import { coveredRoof, slidingDoor, saxonCargo } from './sax349';
import { sax316Cab } from './sax316-cab';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1];
const crown = (y: number) => 2.237 - 0.174 * (y / 1.39) ** 2;
const covered = (s: FlatWagonSpec) => s.variant.startsWith('bay258');
function bounds(s: FlatWagonSpec) {
  const mid = -s.bodyShift,
    half = s.halfDeck;
  return { left: mid - half, right: mid + half, mid, half };
}
export function baySheetParts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const { left, right, mid, half } = bounds(s);
  const gl = covered(s);
  const parts = [
    part('bay:frame', ostbahnFrame(s)),
    floorPart(left, right),
    ...sides.flatMap((d) => [
      part('bay:end:' + d, openWagonEnd(d, s.cab), p(flatFrameEnd(s, d))),
      part('bay:head:' + d, head(d, gl), p(d > 0 ? right : left, 0, 1.2)),
      part('bay:side:' + d, wall(d, half, gl), p(mid, d * 1.28, 1.2)),
      ...(gl ? [glDoor(mid, d)] : sides.map((e) => leaf(mid, d, e))),
    ]),
    ...(s.cab ? cab(right, gl) : []),
    ...(gl
      ? [
          part('258:roof', coveredRoof(half + 0.085, crown), p(mid, 0, 1.2)),
          ...saxonCargo(mid, load),
        ]
      : load === 'cattle'
        ? cattleLoad(mid)
        : []),
  ];
  return gl ? parts : parts.map(greenPaint);
}
function cattleLoad(mid: number) {
  return [-2.95, -2.04, -1.13, 1.13, 2.04, 2.95].map((x, i) => {
    const direction = i % 2 ? 1 : -1;
    return {
      ...part(
        'cargo:cattle:' + i,
        animal(false, i, 0),
        p(mid + x, -direction * 0.16, 1.2),
      ),
      yaw: (direction * Math.PI) / 2,
    };
  });
}
function floorPart(left: number, right: number) {
  const width = right - left + 0.02;
  return part('bay:floor', [
    box(left, -1.26, 1.16, width, 2.52, 0.04, 0x928678, 'wagonInteriorWood'),
  ]);
}
function greenPaint(item: Part): Part {
  return {
    ...item,
    shapes: item.shapes.map((shape) => {
      if (shape.color === 0x613b30) return { ...shape, color: 0x263e2b };
      if (shape.color === red)
        return {
          ...shape,
          color: 0x365d44,
          material: 'wagonGreenWood' as const,
        };
      if (shape.material === 'wagonInteriorWood')
        return { ...shape, color: 0xb8b7ae };
      return shape;
    }),
  };
}
function lookoutBase(x: number, floor: number) {
  const height = floor + 1.09 - 3.396;
  return part(
    'bay:lookout-base',
    [box(-0.4, -0.635, 3.396, 0.52, 1.27, height, red, 'wagonWood')],
    p(x),
  );
}
function cab(x: number, gl: boolean) {
  if (!gl) return voCab(x);
  const floor = 2.575;
  return [
    ...sax316Cab(x, floor),
    lookoutBase(x, floor),
    part(
      'bay:cab-support',
      [
        box(0.08, -0.56, 1.2, 0.65, 1.12, floor - 1.285, red, 'wagonWood'),
        ...sides.map((d) =>
          box(0.69, d * 0.55 - 0.032, 1.2, 0.05, 0.064, floor - 1.285, iron),
        ),
      ],
      p(x),
    ),
  ];
}
function voCab(x: number) {
  const floor = 2.18;
  const top = floor - 0.085;
  return [
    ...sax316Cab(x, floor, 'bay301'),
    part(
      'bay:cab-support',
      [
        ...sides.flatMap((d) => [
          box(0.1, d * 0.54 - 0.03, 1.2, 0.06, 0.06, top - 1.2, iron),
          box(0.68, d * 0.54 - 0.03, 1.2, 0.06, 0.06, top - 1.2, iron),
          tube(p(0.13, d * 0.54, 1.24), p(0.71, d * 0.54, top), 0.025, iron),
          box(0.06, d * 0.64 - 0.03, top - 0.045, 0.71, 0.06, 0.045, iron),
        ]),
        tube(p(0.67, 0, 1.2), p(0.67, 0, top), 0.024, iron),
      ],
      p(x),
    ),
  ];
}
function head(d: number, gl: boolean) {
  const top = (y: number) => crown(y) - 0.003;
  if (!gl) return openHead(d);
  const edge = Array.from({ length: 13 }, (_, i) =>
    Math.min(1.3, Math.max(-1.3, ((6 - i) * 1.39) / 6)),
  );
  return [
    surface(
      [p(0, -1.3), p(0, 1.3), ...edge.map((y) => p(0, y, top(y)))],
      red,
      'wagonWood',
    ),
    ...[-1.24, -0.52, 0.52, 1.24].map((y) =>
      box(
        d * 0.025 - 0.025,
        y - 0.034,
        -0.04,
        0.05,
        0.068,
        top(Math.abs(y) + 0.034) + 0.04,
        iron,
      ),
    ),
    box(-0.028, -1.3, 1.94, 0.056, 2.6, 0.06, iron),
  ];
}
function openHead(d: number) {
  return [
    wagonInteriorPlank(
      box(-0.02, -1.3, 0, 0.04, 2.6, 2, red, 'wagonWood'),
      d > 0 ? 'xMin' : 'xMax',
    ),
    ...[-1.24, -0.52, 0.52, 1.24].map((y) =>
      box(d * 0.045 - 0.025, y - 0.034, -0.04, 0.05, 0.068, 2.04, iron),
    ),
    box(-0.028, -1.3, 1.94, 0.056, 2.6, 0.06, iron),
  ];
}
function wall(d: number, h: number, gl: boolean) {
  const height = gl ? crown(1.3) - 0.003 : 2;
  return [
    ...sides.flatMap((e) => bay(d, e, h, height, gl)),
    ...(gl
      ? [
          box(-0.76, -0.02, 1.97, 1.52, 0.04, height - 1.97, red, 'wagonWood'),
          ...[0.025, 1.99].map((z) =>
            box(
              -1.81 - d * 0.74,
              d * 0.13 - 0.026,
              z,
              3.62,
              0.052,
              0.052,
              iron,
            ),
          ),
        ]
      : []),
  ];
}
function upright(x: number, d: number, height: number) {
  return box(
    x - 0.035,
    d * 0.04 - 0.02,
    -0.04,
    0.07,
    0.04,
    height + 0.04,
    iron,
  );
}
function bay(d: number, e: number, h: number, height: number, gl: boolean) {
  const x = e > 0 ? 0.76 : -h,
    w = h - 0.76;
  const pitch = (w - 0.09) / 3;
  return [
    wagonInteriorPlank(
      box(x, -0.02, 0, w, 0.04, height, red, 'wagonWood'),
      d > 0 ? 'yMin' : 'yMax',
    ),
    ...[0, height - 0.055].map((z) =>
      box(x, d * 0.04 - 0.02, z, w, 0.04, 0.055, iron),
    ),
    ...[0, 1, 2, 3].map((i) => upright(e * (0.81 + pitch * i), d, height)),
    tube(
      p(e * (h - 0.04 - pitch), d * 0.055, 0.055),
      p(e * (h - 0.04), d * 0.055, height - 0.06),
      0.024,
      iron,
    ),
    ...(gl ? vent(e * (0.81 + pitch / 2), d) : []),
  ];
}
function vent(x: number, d: number) {
  return [
    box(x - 0.36, d * 0.04 - 0.02, 1.51, 0.72, 0.04, 0.36, iron),
    ...[0, 1, 2, 3].map((i) =>
      box(
        x - 0.31,
        d * 0.064 - 0.013,
        1.56 + i * 0.074,
        0.62,
        0.026,
        0.041,
        0x62615a,
      ),
    ),
  ];
}
function glDoor(x: number, d: number) {
  const door = slidingDoor(x, d, true);
  return {
    ...door,
    shapes: door.shapes.map((shape) =>
      shape.color === 0x787e7a
        ? { ...shape, color: red, material: 'wagonWood' as const }
        : shape,
    ),
  };
}
function leaf(mid: number, d: number, e: number): Part {
  const x = e > 0 ? -0.75 : 0;
  const shapes = [
    wagonInteriorPlank(
      box(x, -d * 0.06 - 0.02, 0, 0.75, 0.04, 2, red, 'wagonWood'),
      d > 0 ? 'yMin' : 'yMax',
    ),
    ...[0.04, 0.71].map((u) =>
      box(-e * u - 0.035, -d * 0.02 - 0.02, 0, 0.07, 0.04, 2, iron),
    ),
    ...[0, 0.96, 1.94].map((z) =>
      box(x, -d * 0.02 - 0.02, z, 0.75, 0.04, 0.06, iron),
    ),
    ...[0.22, 1.63].flatMap((z) => [
      box(e > 0 ? -0.5 : 0, -0.015, z, 0.5, 0.03, 0.055, iron),
      tube(p(0, 0, z - 0.045), p(0, 0, z + 0.11), 0.028, iron),
    ]),
    box(-e * 0.68 - 0.034, -0.022, 0.88, 0.068, 0.044, 0.27, 0x595950),
  ];
  return {
    ...part(
      'bay301:door:' + d + ':' + e,
      shapes,
      p(mid + e * 0.75, d * 1.34, 1.2),
    ),
    drive: 'bayDoor:' + d + ':' + e,
    anchors: { hinge: p(), handle: p(-e * 0.68, 0, 1) },
  };
}
export function baySheetPlates(
  s: FlatWagonSpec,
  number?: string,
): WagonPlate[] {
  const { mid, half } = bounds(s),
    gl = covered(s);
  const x = 0.81 + (half - 0.85) / 2;
  const plate = (u: number) => ({
    x: mid + u,
    reverseX: mid - u,
    y: 1.306,
    ink: 0xffefd1,
  });
  const serial =
    number ??
    FLAT_WAGON_VARIANTS[s.variant].model.split(' ').slice(-2).join(' ');
  return [ownerPlate(plate(-x), gl, serial), dataPlate(plate(x), gl)];
}
type Position = Pick<WagonPlate, 'x' | 'reverseX' | 'y' | 'ink'>;
function ownerPlate(
  position: Position,
  gl: boolean,
  serial: string,
): WagonPlate {
  return {
    ...position,
    z: 2.67,
    height: 0.34,
    mark: 'bayern',
    caption: {
      district: '',
      lines: [
        'K.Bay.Sts.B.',
        gl ? 'Regensburg' : 'Augsburg',
        serial,
        gl ? 'Gl' : 'VOmz',
      ],
      size: gl ? 0.125 : 0.11,
    },
  };
}
function dataPlate(position: Position, gl: boolean): WagonPlate {
  return {
    ...position,
    z: 2.18,
    height: 0,
    mark: null,
    caption: {
      district: '',
      lines: gl
        ? ['10 000 kg', 'Radst. 5,50 m']
        : ['15 000 kg', 'Radst. 4,50 m'],
      size: gl ? 0.099 : 0.086,
    },
  };
}
