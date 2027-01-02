import { ostbahnFrame } from './bay313';
import {
  BRAKEMAN_STAND,
  BRAKEMAN_EYE,
  BRAKEMAN_CONTROL,
} from './brake-cab-interior';
import { bulkCargo } from './cargo-loads';
import {
  flatFrameEnd,
  flatWagonPart as part,
  type FlatWagonLoad,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { openWagonEnd } from './goods-wagon-frame';
import { point, type PlacedPart, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

const sides = [-1, 1],
  rows = [0, 1, 2, 3, 4, 5],
  iron = 0x343632,
  paint = 0x864939;
export function oqrParts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const x = -s.bodyShift,
    h = s.halfDeck;
  return [
    part('oqr:frame', ostbahnFrame(s)),
    part(
      'oqr:deck',
      [box(-h, -1.26, -0.04, 2 * h, 2.52, 0.04, 0x927759, 'wagonInteriorWood')],
      point(x, 0, s.floor),
    ),
    ...sides.flatMap((d) => [
      part('oqr:end:' + d, openWagonEnd(d, s.cab), point(flatFrameEnd(s, d))),
      part('oqr:head:' + d, head(d), point(x + d * h, 0, s.floor)),
      ...sides.map((e) => panel(d, e, x, h, s.floor)),
      panel(d, 0, x, h, s.floor),
    ]),
    ...(s.cab ? brake(s) : []),
    ...cargo(s, load),
  ];
}
function head(d: number) {
  return [
    ...rows.map((i) =>
      box(
        d * 0.02 - 0.02,
        -1.3,
        i * 0.18,
        0.04,
        2.6,
        0.175,
        paint,
        'wagonInteriorWood',
      ),
    ),
    ...[-1.23, -0.58, 0.58, 1.23].map((y) =>
      box(d * 0.06 - 0.02, y - 0.035, -0.06, 0.04, 0.07, 1.14, iron),
    ),
    box(-0.04, -1.31, 1.07, 0.08, 2.62, 0.03, iron),
  ];
}
function panel(d: number, e: number, x: number, h: number, floor: number) {
  const start = e < 0 ? -h : e > 0 ? h / 2 : -h / 2;
  const width = e === 0 ? h : h / 2;
  const fittings =
    e === 0
      ? [0.05, width / 2 - 0.034, width / 2 + 0.034, width - 0.05]
      : [e < 0 ? 0.05 : width - 0.05];
  return part(
    'oqr:panel:' + d + ':' + e,
    [
      ...rows.map((i) =>
        box(0, -0.02, i * 0.18, width, 0.04, 0.175, paint, 'wagonInteriorWood'),
      ),
      box(0, -0.035, 1.07, width, 0.07, 0.03, iron),
      ...fittings.flatMap((a) => [
        box(a - 0.034, d * 0.04 - 0.02, -0.09, 0.068, 0.04, 1.18, iron),
        box(a - 0.055, d * 0.058 - 0.028, -0.12, 0.11, 0.056, 0.19, iron),
        box(a - 0.05, d * 0.055 - 0.02, 0.92, 0.1, 0.04, 0.055, iron),
      ]),
    ],
    point(x + start, d * 1.28, floor),
  );
}
function brake(s: FlatWagonSpec): Part[] {
  const beam = flatFrameEnd(s, 1),
    x = beam + 0.035;
  return [
    part(
      'oqr:brake',
      [
        box(-0.24, -1.23, -0.07, 0.51, 2.46, 0.07, iron),
        ...sides.flatMap(rail),
        tube(point(0.22, 0, -0.38), point(0.22, 0, 1.08), 0.029, iron),
        tube(point(0.22, -0.23, 1.08), point(0.22, 0.23, 1.08), 0.024, iron),
      ],
      point(x, 0, s.floor),
    ),
    {
      ...part('oqr:operator', [], point(x, 0, s.floor)),
      anchors: {
        [BRAKEMAN_STAND]: point(),
        [BRAKEMAN_EYE]: point(0, 0, 1.6),
        [BRAKEMAN_CONTROL]: point(0.22, 0, 1.08),
      },
    },
  ];
}
function cargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (typeof load === 'string' || load.bulk !== 'coal' || load.fill <= 0)
    return [];
  return bulkCargo(oqrBed(s), 'coal', load.fill, part).map((p) => ({
    ...p,
    origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
  }));
}

function rail(d: number) {
  const at = (y: number, z: number) => point(0.21, d * y, z);
  return [
    tube(at(1.15, 0), at(1.15, 0.95), 0.022, iron),
    tube(at(1.15, 0.95), at(0.28, 0.95), 0.022, iron),
    tube(at(0.28, 0.95), at(0.28, 0), 0.022, iron),
    box(-0.21, d * 1.22 - 0.13, -0.4, 0.45, 0.26, 0.045, iron),
    box(-0.14, d * 1.17 - 0.025, -0.39, 0.06, 0.05, 0.38, iron),
  ];
}

export function oqrBed(s: FlatWagonSpec) {
  const h = s.halfDeck;
  return {
    halfLength: h - 0.02,
    halfWidth: 1.24,
    floor: s.floor + 0.002,
    heapBase: 2.13,
    clamp: { x: h - 0.03, y: 1.23 },
  };
}
export const removablePanel = (p: PlacedPart) =>
  p.id.startsWith('flat:oqr:panel:') && p.id.endsWith(':0');
export function liftPanel(p: PlacedPart, t: number, side: number) {
  const pos = p.position,
    d = Math.sign(pos.y);
  if (!t || (side && side !== d)) return pos;
  const lift = Math.min(1, t * 5),
    out = Math.max(0, Math.min(1, (t - 0.2) * 4));
  const lower = Math.max(0, (t - 0.45) / 0.55);
  return point(
    pos.x,
    pos.y + d * 0.21 * out,
    pos.z + 0.16 * lift - 1.24 * lower,
  );
}
