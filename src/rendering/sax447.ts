import { saxonCabSeat } from './sax316-cab';
import { flatWagonCab } from './flat-wagon-cab';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  flatFrameEnd,
  flatDeckEnd,
  FLAT_RED,
  flatWagonPart as part,
  type FlatWagonLoad,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { coveredSaxonBody, saxonCargo } from './sax349';
import { ostbahnFrame } from './bay313';
import { openWagonEnd } from './goods-wagon-frame';
import { bulkCargo } from './cargo-loads';
import type { WagonPlate } from './goods-wagon-plates';
import {
  BRAKEMAN_STAND,
  BRAKEMAN_EYE,
  BRAKEMAN_CONTROL,
} from './brake-cab-interior';

const sides = [-1, 1],
  gray = 0x787e7a,
  iron = 0x363936,
  low = [0, 1, 2, 3, 4],
  high = [...low, 5, 6, 7];
function brakePlatform(s: FlatWagonSpec): Part[] {
  if (!s.cab) return [];
  if (s.variant !== 'sax416-cab') return brakeSeat();
  const x = s.halfDeck - s.bodyShift;
  return [
    part('416:sill', [
      box(x, -1.26, 1.16, flatDeckEnd(s, 1) + 0.75 - x, 2.52, 0.08, gray),
    ]),
    ...flatWagonCab(s).map((p) =>
      p.id === 'flat:brake-cab-interior'
        ? saxonCabSeat(flatDeckEnd(s, 1) + 0.21, 1.305, 0.11)
        : {
            ...p,
            shapes: p.shapes.map((shape) =>
              shape.color === FLAT_RED
                ? {
                    ...shape,
                    color: gray,
                    material: 'wagonInteriorWood' as const,
                  }
                : shape,
            ),
          },
    ),
  ];
}
const leaf = 0.76;
export function sax447Parts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const x = -s.bodyShift,
    h = s.halfDeck,
    rows = s.variant.startsWith('sax484') ? high : h > 3 ? [...low, 5] : low;
  return [
    part(
      '447:frame',
      ostbahnFrame(s).map((shape) => ({ ...shape, color: gray })),
    ),
    part(
      '447:floor',
      [box(-h, -1.26, -0.04, 2 * h, 2.52, 0.04, 0x948267, 'wagonInteriorWood')],
      point(x, 0, s.floor),
    ),
    ...sides.map((d) => fittings(s, d)),
    ...(s.variant.startsWith('sax349')
      ? coveredSaxonBody(x)
      : sides.flatMap((d) => [
          part('447:head:' + d, head(d, rows), point(x + d * h, 0, s.floor)),
          part('447:wall:' + d, wall(d, rows, h), point(x, d * 1.28, s.floor)),
          ...sides.map((e) => door(d, e, x, rows)),
        ])),
    ...brakePlatform(s),
    ...(s.variant.startsWith('sax349') ? saxonCargo(x, load) : coal(s, load)),
  ];
}
function head(d: number, rows: number[]) {
  const height = rows.length * 0.2;
  return [
    ...rows.map((i) =>
      box(
        d * 0.02 - 0.02,
        -1.3,
        i * 0.2,
        0.04,
        2.6,
        0.194,
        gray,
        'wagonInteriorWood',
      ),
    ),
    ...[-1.24, -0.54, 0.54, 1.24].map((y) =>
      box(d * 0.055 - 0.02, y - 0.035, -0.05, 0.04, 0.07, height + 0.05, iron),
    ),
    box(-0.02, -1.31, height - 0.022, 0.07, 2.62, 0.03, iron),
  ];
}
function boards(rows: number[], x: number, w: number, y = 0) {
  return rows.map((i) =>
    box(x, y - 0.02, i * 0.2, w, 0.04, 0.194, gray, 'wagonInteriorWood'),
  );
}
function wall(d: number, rows: number[], h: number) {
  const height = rows.length * 0.2;
  return sides.flatMap((e) => [
    ...boards(rows, e === 1 ? leaf : -h, h - leaf),
    box(
      e === 1 ? leaf : -h,
      -0.033,
      height - 0.026,
      h - leaf,
      0.066,
      0.034,
      iron,
    ),
    ...uprights(d, e, height, h),
    tube(
      point(e * (h - 0.05), d * 0.04, 0.096),
      point(e * (h - 1.06), d * 0.04, height - 0.084),
      0.021,
      iron,
    ),
  ]);
}
function uprights(d: number, e: number, height: number, h: number) {
  return [leaf + 0.048, 1.84, ...(h > 3 ? [2.8] : []), h - 0.036].flatMap(
    (u) => [
      box(
        e * u - 0.038,
        d * 0.04 - 0.021,
        -0.078,
        0.076,
        0.042,
        height + 0.08,
        iron,
      ),
      ...[0.095, height * 0.48, height - 0.125].map((z) =>
        box(e * u - 0.026, d * 0.066 - 0.007, z, 0.052, 0.014, 0.028, 0x616359),
      ),
    ],
  );
}
function door(d: number, e: number, center: number, rows: number[]): Part {
  const height = rows.length * 0.2;
  const x = e > 0 ? -leaf : 0,
    y = -d * 0.08;
  const shapes = [
    ...boards(rows, x, leaf - 0.003, y),
    ...[0.04, leaf - 0.04].map((u) =>
      box(-e * u - 0.032, y + d * 0.036 - 0.017, 0, 0.064, 0.034, height, iron),
    ),
    ...[0.13, height - 0.21].flatMap((z) => [
      box(x, y + d * 0.056 - 0.015, z, leaf, 0.03, 0.052, iron),
      tube(point(0, 0, z - 0.065), point(0, 0, z + 0.105), 0.028, iron),
    ]),
    box(-e * 0.665 - 0.034, -0.02, 0.38, 0.068, 0.04, 0.2, iron),
  ];
  return {
    ...part(
      '447:door:' + d + ':' + e,
      shapes,
      point(center + e * leaf, d * 1.36, 1.2),
    ),
    drive: 'bayDoor:' + d + ':' + e,
    anchors: { hinge: point(), handle: point(-e * 0.665, 0, 0.48) },
  };
}
function brakeSeat() {
  return [
    part('447:stand', [
      box(2.64, -1.25, 1.16, 0.7, 2.5, 0.04, gray, 'wagonInteriorWood'),
      ...sides.flatMap(rails),
      box(2.73, -0.35, 2.22, 0.052, 0.7, 0.21, gray, 'wagonInteriorWood'),
      ...sides.map((d) =>
        box(2.76, d * 0.25 - 0.03, 1.37, 0.31, 0.06, 0.76, iron),
      ),
      box(2.75, -0.38, 1.32, 0.45, 0.76, 0.055, iron),
      tube(point(3.29, 0, 1.2), point(3.29, 0, 2.39), 0.031, iron),
      tube(point(3.29, -0.24, 2.39), point(3.29, 0.24, 2.39), 0.025, iron),
    ]),
    seatMount(),
  ];
}
function seatMount(): Part {
  return {
    ...part('brake-seat', seatBoards(), point(2.94, 0, 1.73)),
    anchors: {
      [BRAKEMAN_STAND]: point(),
      [BRAKEMAN_EYE]: point(0.07, 0, 1.23),
      [BRAKEMAN_CONTROL]: point(0.35, 0, 0.66),
      'brakeman:seat': point(0, 0, 0.45),
    },
  };
}
function seatBoards() {
  return [
    box(-0.15, -0.32, 0.4, 0.32, 0.64, 0.05, 0x746044, 'wagonInteriorWood'),
    box(0.21, -0.33, -0.04, 0.32, 0.66, 0.04, iron),
    ...sides.map((d) =>
      box(0.1, d * 0.27 - 0.02, -0.04, 0.11, 0.04, 0.04, iron),
    ),
  ];
}
function coal(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (
    typeof load === 'string' ||
    !['coal', 'coke'].includes(load.bulk) ||
    load.fill <= 0
  )
    return [];
  const h = s.halfDeck;
  const bed = {
    halfLength: h - 0.02,
    halfWidth: 1.24,
    floor: s.floor + 0.002,
    heapBase: load.bulk === 'coke' ? 2.66 : h > 3 ? 2.26 : 2.05,
    clamp: { x: h - 0.03, y: 1.23 },
  };
  return bulkCargo(
    bed,
    load.bulk === 'coke' ? 'coke' : 'coal',
    load.fill,
    part,
  ).map((p) => ({
    ...p,
    origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
  }));
}
export function sax447Plates(s: FlatWagonSpec, number?: string): WagonPlate[] {
  if (s.variant.startsWith('eloqr')) return oqrPlates(s, number);
  if (s.el) return elPlates(s, number || (s.cab ? '33184' : '33106'));
  const base = saxonSerial[s.variant.split('-')[0]] ?? 21521;
  const serial =
    number ||
    s.earlyGm ||
    (s.gm ? (s.cab ? '70208' : '18417') : String(base + Number(s.cab)));
  if (s.gm && !s.earlyGm)
    return plateLayer(s, serial, 0).map((p) => ({
      ...p,
      ...letterStyle(0, s.cab ? 0xf0eee0 : 0x201e1a),
    }));
  return [0, 1].flatMap((layer) => plateLayer(s, serial, layer));
}
function oqrPlates(s: FlatWagonSpec, number?: string): WagonPlate[] {
  const x = -s.bodyShift,
    style = { ...letterStyle(0, 0xeee7d3), z: 1.75 };
  return [
    {
      ...style,
      x: x - 1.74,
      reverseX: x + 1.74,
      mark: 'elsass',
      height: 0.14,
      caption: caption([number || (s.cab ? '2405' : '2406'), 'Oqr'], 0.105),
    },
    {
      ...style,
      x: x + 1.74,
      reverseX: x - 1.74,
      mark: null,
      height: 0,
      caption: caption(['10 000 kg', s.cab ? '5 470 kg' : '4 975 kg'], 0.082),
    },
  ];
}
function elPlates(s: FlatWagonSpec, serial: string): WagonPlate[] {
  const x = -s.bodyShift,
    style = letterStyle(0, 0xf0eee0);
  return [
    {
      ...style,
      x: x - 1.32,
      reverseX: x + 1.32,
      mark: 'elsass',
      height: 0.14,
      caption: caption([serial, 'Gm'], 0.11),
    },
    {
      ...style,
      x: x + 1.32,
      reverseX: x - 1.32,
      mark: null,
      height: 0,
      caption: caption(['15 000 kg', s.cab ? '10 255 kg' : '9 210 kg'], 0.085),
    },
  ];
}
const saxonSerial: Record<string, number> = {
  sax322: 16201,
  sax316: 31501,
  sax416: 33542,
  sax349: 13501,
  sax484: 25481,
};
function plateLayer(s: FlatWagonSpec, serial: string, layer: number) {
  const offset = -s.bodyShift,
    large = /^sax(316|416)/.test(s.variant);
  const shift = 0.009 * layer;
  const style = letterStyle(
    layer,
    layer ? (s.variant === 'sax316-cab' ? 0xf0eee0 : 0xffdb63) : 0x28251c,
  );
  return [
    {
      ...style,
      x: offset - 1.32 - shift,
      reverseX: offset + 1.32 + shift,
      mark: null,
      height: 0,
      caption: caption(['K.Sächs.Sts.E.B.', serial], 0.084),
    },
    {
      ...style,
      x: offset + 1.32 - shift,
      reverseX: offset - 1.32 + shift,
      mark: 'sachsen' as const,
      height: 0.25,
      caption: caption([large ? '15 000 kg' : '10 000 kg'], 0.09),
    },
  ];
}

function fittings(s: FlatWagonSpec, d: number) {
  return part(
    '447:end:' + d,
    openWagonEnd(d, s.cab),
    point(flatFrameEnd(s, d)),
  );
}

function rails(d: number) {
  return [
    box(2.72, d * 0.4 - 0.03, 1.2, 0.06, 0.06, 1.23, iron),
    box(2.75, d * 0.4 - 0.03, 1.35, 0.48, 0.06, 0.06, iron),
    tube(point(3.28, d * 1.16, 1.18), point(3.28, d * 1.16, 2.12), 0.021, iron),
    tube(point(3.28, d * 1.16, 2.12), point(3.28, d * 0.4, 2.12), 0.021, iron),
    tube(point(3.28, d * 0.4, 1.2), point(3.28, d * 0.4, 2.12), 0.021, iron),
  ];
}

function letterStyle(layer: number, ink: number) {
  return {
    y: 1.305 + 0.003 * layer,
    z: 1.82 + 0.009 * layer,
    ink,
    emblemTint: ink,
  };
}

function caption(lines: string[], size: number) {
  return { district: '', lines, size };
}
