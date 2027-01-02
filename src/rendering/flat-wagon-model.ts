import {
  sax416Stand,
  sax316Stand,
  oqrStand,
  sax447Stand,
  segStand,
  ostbahnStand,
  bayPlatformStand,
} from '../shared/open-wagon-stands';

import { sax316Parts } from './sax316';
import { slideSaxonDoor } from './sax349';
import { oqrParts, liftPanel, removablePanel } from './el-oqr';
import { sax447Parts } from './sax447';
import { bay351Parts } from './bay351';
import { bay349Body } from './bay349';
import { bay356Parts } from './bay356';
import { bay358Parts } from './bay358';
import { bay309Cover } from './bay309-cover';
import { bay309Parts } from './bay309';
import { kaiserstuhlParts } from './kaiserstuhl';
import { baySheetParts } from './bay-sheets';
import { bay313Parts } from './bay313';
import { bay310Cargo } from './bay310-cargo';
import { bay310Parts } from './bay310';
import { saxonBody, saxonGrey, rmPaint } from './saxon-stake-wagon';
import { wagonStepAnchor } from './goods-wagon-steps';
import { flatWagonSpokes } from './flat-wagon-wheels';
import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { mffeParts } from './mffe';
import { wagonAxle, wagonRunningGear } from './goods-wagon-running-gear';
import {
  flatWagonSpec,
  flatFrameEnd,
  flatDeckEnd,
  type FlatWagonVariant,
  type FlatWagonLoad,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { flatWagonFrame } from './flat-wagon-frame';
import { flatWagonBody } from './flat-wagon-body';
import { flatWagonCab } from './flat-wagon-cab';
import { flatWagonCargo } from './flat-wagon-cargo';
import { flatWagonSockets, flatTailAnchor } from './flat-wagon-sockets';
export function flatWagonParts(
  v: FlatWagonVariant,
  load: FlatWagonLoad = 'empty',
  cover?: number,
): Part[] {
  const s = flatWagonSpec(v);
  const parts: Part[] = [
    { id: 'flat', origin: point(), shapes: [], anchors: flatWagonAnchors(v) },
    ...bodyParts(s, load),
    ...(s.gable && cover !== undefined ? [bay309Cover(s, cover)] : []),
    ...flatWagonSockets(s),
  ];
  if (v === 'sax15-rm12' || v === 'sax15-rm18')
    return parts.map((p) => rmPaint(p, v === 'sax15-rm12'));
  return v === 'sax15-grey' ? parts.map(saxonGrey) : parts;
}
function bodyParts(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (s.variant.startsWith('mffe'))
    return [...mffeParts(s, load), ...runningGear(s)];
  if (s.variant.startsWith('eloqr'))
    return [...oqrParts(s, load), ...runningGear(s)];
  if (/^sax(316|322)/.test(s.variant))
    return [...sax316Parts(s, load), ...runningGear(s)];
  if (/^sax(349|416|447|484)/.test(s.variant))
    return [...sax447Parts(s, load), ...runningGear(s)];
  if (s.variant.startsWith('seg'))
    return [...kaiserstuhlParts(s, load), ...runningGear(s)];
  if (/^bay(258|301)/.test(s.variant))
    return [...baySheetParts(s, load), ...runningGear(s)];
  if (s.gable) return [...bay309Parts(s, load), ...runningGear(s)];
  if (s.ostbahn) return [...bay313Parts(s, load), ...runningGear(s)];
  return platformParts(s, load);
}
function platformParts(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (s.variant === 'bay351')
    return [...bay351Parts(s), ...runningGear(s), ...flatWagonCargo(s, load)];
  if (s.bayCab)
    return [...bay356Parts(s), ...runningGear(s), ...flatWagonCargo(s, load)];
  if (s.threeAxle)
    return [...bay358Parts(s), ...runningGear(s), ...flatWagonCargo(s, load)];
  if (s.bavarian)
    return [...bay310Parts(s), ...runningGear(s), ...bay310Cargo(s, load)];
  return [
    ...flatWagonFrame(s),
    ...runningGear(s),
    ...(s.variant === 'bay349'
      ? bay349Body()
      : s.variant === 'sax15'
        ? saxonBody(s)
        : flatWagonBody(s)),
    ...(s.cab ? flatWagonCab(s) : []),
    ...flatWagonCargo(s, load),
  ];
}
function runningGear(s: FlatWagonSpec) {
  const gear = wagonRunningGear(s.axleBase, s.cab);
  if (s.threeAxle) gear.push(...wagonAxle(0, 2, false));
  return gear.map((p) => ({
    ...p,
    id: p.id.replace('g10:', 'flat:'),
    parent: 'flat',
    origin: point(p.origin.x - s.shift, p.origin.y, p.origin.z),
    shapes:
      !s.rail && p.id.includes('wheel-spokes:')
        ? flatWagonSpokes(Number(p.id.split(':').at(-1)))
        : p.shapes,
  }));
}
export function placedFlatWagon(
  v: FlatWagonVariant,
  load: FlatWagonLoad,
  angle = 0,
  door = 0,
  doorSide = 0,
  cover?: number,
) {
  const cabAngle =
    /^(mffeg|mffen|bay258|bay301|elgm|sax(316(?:gm)?|322|416))-cab$/.test(v)
      ? 0
      : (door * Math.PI) / 2;
  const opening = (side: number) =>
    !doorSide || side === doorSide ? (door * Math.PI) / 2 : 0;
  return placeAssembly(
    { id: 'flat', parts: flatWagonParts(v, load, cover) },
    {
      'bayDoor:1:-1': opening(1),
      'bayDoor:1:1': -opening(1),
      'bayDoor:-1:-1': -opening(-1),
      'bayDoor:-1:1': opening(-1),
      'cabDoor:1': cabAngle,
      'cabDoor:-1': -cabAngle,
    },
  ).map((p) => ({
    ...p,
    position: transform(panelPosition(p, door, doorSide), point(), angle),
    angle: p.angle + angle,
  }));
}
function panelPosition(
  p: Parameters<typeof slideSaxonDoor>[0],
  door: number,
  side: number,
) {
  if (p.id.startsWith('flat:mffe:door:')) {
    const d = Math.sign(p.position.y);
    if (!side || side === d)
      return { ...p.position, x: p.position.x + d * door * 1.63 };
  }
  return removablePanel(p)
    ? liftPanel(p, door, side)
    : slideSaxonDoor(p, door, side);
}
function flatShunterStand(s: FlatWagonSpec, end: number) {
  if (s.variant.startsWith('eloqr')) return oqrStand(s.length, end, s.cab);
  if (/^sax(349|447|484)/.test(s.variant))
    return sax447Stand(s.length, end, s.cab);
  if (/^(mffeg|mffen|bay258|bay301|sax316|sax322)/.test(s.variant))
    return sax316Stand(s.length, end, s.cab);
  if (s.variant.startsWith('seg')) return segStand(s.length, end, s.cab);
  if (s.variant.startsWith('sax416')) return sax416Stand(s.length, end, s.cab);
  if (s.ostbahn) return ostbahnStand(s.length, end, s.cab, s.gable);
  if (s.bayPlatform) return bayPlatformStand(s.length, end, s.cab);
  return s.cab && end > 0
    ? point(flatDeckEnd(s, 1) + 0.325, 1.3, 0.725)
    : wagonStepAnchor(end, flatFrameEnd(s, end));
}
export function flatWagonAnchors(
  v: FlatWagonVariant,
): Record<string, ReturnType<typeof point>> {
  const s = flatWagonSpec(v);
  const anchors = Object.fromEntries(
    [-1, 1].flatMap((e) => {
      const x = flatFrameEnd(s, e);
      const axle = (e * s.axleBase) / 2 - s.shift;
      return [
        [`coupling:${e}`, point(x + e * 0.45, 0, 1.04)],
        [`couplingTrigger:${e}`, point(x + e * 0.65, 0, 1.04)],
        [`shunter:${e}`, flatShunterStand(s, e)],
        [`tail:round:${e}`, point(x + e * 0.53, -e * 0.875, 1.1)],
        ...[-1, 1].flatMap((y) => [
          [`wheel:${e}:${y}`, point(axle, y * 0.75, 0)],
          [`buffer:${e}:${y}`, point(x + e * 0.65, y * 0.875, 1.04)],
          [`tail:${e}:${y}`, flatTailAnchor(s, e, y)],
        ]),
        [`axle:${e}`, point(axle, 0, 0.5)],
        [`load:${e}`, loadAnchor(s, e)],
      ];
    }),
  );
  return s.threeAxle ? { ...anchors, ...middleAxleAnchors } : anchors;
}
const middleAxleAnchors = {
  'axle:0': point(0, 0, 0.5),
  'wheel:0:-1': point(0, -0.75),
  'wheel:0:1': point(0, 0.75),
};
function loadAnchor(s: FlatWagonSpec, e: number) {
  if (s.variant.startsWith('mffe'))
    return point(-s.bodyShift, e * s.halfWidth, s.floor);
  return point(
    e * (s.halfDeck - 0.4) - s.bodyShift,
    0,
    s.ostbahn || s.bavarian || s.bayPlatform ? s.floor : 1.4,
  );
}
