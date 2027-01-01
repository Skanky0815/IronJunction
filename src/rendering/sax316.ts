import { point, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  FLAT_RED,
  type FlatWagonLoad,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { coveredSaxonBody, saxonCargo } from './sax349';
import { ostbahnFrame } from './bay313';
import { sax316Cab } from './sax316-cab';
import { openWagonEnd } from './goods-wagon-frame';
import { wagonInteriorPlank } from './wagon-interior-style';
import { box } from './platform-primitives';

export function sax316Parts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const x = -s.bodyShift,
    h = s.halfDeck;
  const frame = ostbahnFrame(s);
  const red = s.el || s.variant === 'sax316-cab';
  const cabin = s.cab ? sax316Cab(x + h, s.el ? 2.39 : 2.49) : [];
  const body = coveredSaxonBody(x, h, s.el);
  const parts = [
    part(
      '316:frame',
      s.gm || s.el
        ? frame.map((shape) => ({ ...shape, color: 0x30312e }))
        : red
          ? frame
          : frame.map((shape) => ({ ...shape, color: 0x787e7a })),
    ),
    part('316:floor', floorShapes(h), point(x, 0, s.floor)),
    ...[-1, 1].map((d) =>
      part('316:end:' + d, openWagonEnd(d, s.cab), point(flatFrameEnd(s, d))),
    ),
    ...(s.gm && !red ? body.map(gmBody) : red ? body.map(redBody) : body),
    ...(red ? cabin : cabin.map(grayCab)),
    ...saxonCargo(x, load),
  ];
  return s.earlyGm
    ? parts.map((p) => earlyPaint(p, s.earlyGm === '14483'))
    : parts;
}
function earlyPaint(p: Part, gray: boolean): Part {
  const paint = gray ? 0x787e7a : 0xb8b8a8;
  const end = p.id.startsWith('flat:316:end:');
  return {
    ...p,
    shapes: p.shapes.map((shape) => {
      if (!gray && shape.color === 0x92968d)
        return { ...shape, color: paint, material: 'wagonWhite' as const };
      if (
        p.id === 'flat:316:frame' ||
        shape.color === 0x92968d ||
        (end && shape.color === 0x363d31)
      )
        return { ...shape, color: paint };
      if (end && [0x343c32, 0x434b3e].includes(shape.color))
        return { ...shape, color: gray ? paint : 0x222522 };
      return shape;
    }),
  };
}
function gmBody(p: Part): Part {
  return {
    ...p,
    shapes: p.shapes.map((shape) =>
      shape.color === 0x787e7a ? { ...shape, color: 0x92968d } : shape,
    ),
  };
}
function grayCab(p: Part): Part {
  return {
    ...p,
    shapes: p.shapes.map((shape) =>
      shape.color === FLAT_RED
        ? { ...shape, color: 0x787e7a, material: 'wagonInteriorWood' as const }
        : shape,
    ),
  };
}
function redBody(p: Part): Part {
  return {
    ...p,
    shapes: p.shapes.map((shape) =>
      shape.color === 0x787e7a
        ? { ...shape, color: FLAT_RED, material: 'wagonWood' as const }
        : shape,
    ),
  };
}

function floorShapes(h: number) {
  const sill = 0x30362f;
  return [
    wagonInteriorPlank(
      box(-h + 0.02, -1.26, -0.04, 2 * h - 0.04, 2.52, 0.04, sill),
      'zMax',
    ),
    ...[-1, 1].flatMap((d) => [
      box(-h, d * 1.28 - 0.02, -0.04, 2 * h, 0.04, 0.04, sill),
      box(d * h - 0.02, -1.26, -0.04, 0.04, 2.52, 0.04, sill),
    ]),
  ];
}
