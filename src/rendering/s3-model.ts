import { borries } from '../shared/s101-borries';
import { oldenburgCabTrim } from './s3-oldenburg';
import { oldenburgTenderPaint } from './engine-paint';
import { hartmannParts } from './viiiv1-model';
import { s2Parts } from './s2-model';
import { s7Parts } from './s7-model';
import { p7Parts } from './p7-model';
import { p10Parts } from './p10-model';
import { p6Parts } from './p6-model';
import { rollwagenParts } from './xiih2-model';
import { hannoverFittings } from './s51-fittings';
import { erfurtTender } from './s4-tender';
import {
  expressGeometry,
  tenCabLift,
  type ExpressKey,
  s3Lamp,
} from '../shared/s3-geometry';
import { placeAssembly, point, transform, type Part } from './modular/assembly';
import { frame, wheels } from './s3-frame';
import { tender } from './s3-tender';
import { engine, lids } from './s3-body';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { locoShuntingSteps } from './loco-shunting-steps';
import { locoSlot } from '../shared/shunter-platforms';
const models = {
  s10: 'Preußische S 10',
  s102: 'Preußische S 10.2',
  s101: 'Preußische S 10.1',
  p41o: 'Oldenburgische P 4.1',
  s52o: 'Oldenburgische S 5.2',
  s3o: 'Oldenburgische S 3',
  s3: 'Preußische S 3',
  s2: 'Preußische S 2',
  s7: 'Preußische S 7',
  p7: 'Preußische P 7',
  p10: 'Preußische P 10',
  p6: 'Preußische P 6',
  s4: 'Preußische S 4',
  s51: 'Preußische S 5.1',
  viiiv1: 'Sächsische VIII V1',
  xiih2: 'Sächsische XII H2',
  p41: 'Preußische P 4.1',
  p42: 'Preußische P 4.2',
  s52: 'Preußische S 5.2',
  s6: 'Preußische S 6',
};
export function expressCrew(
  spec: (typeof expressGeometry)[ExpressKey],
  dx = 0,
) {
  const lift =
    'cabLift' in spec ? spec.cabLift : 'deck' in spec ? tenCabLift : 0;
  return s3Crew(dx, lift);
}
export function s3Crew(dx = 0, lift = 0) {
  return {
    'crew:driver': point(dx - 1.4, 0.43, 1.21 + lift),
    'crew:fireman': point(dx - 1.4, -0.43, 1.21 + lift),
    'crew:driver-rest': point(dx - 1.35, 1.29, 2.32 + lift),
  };
}
function tenderAnchors(family: ExpressKey) {
  const spec = expressGeometry[family];
  const model = models[family];
  const front = locoSlot(model, 1)!;
  const rear = locoSlot(model, -1)!;
  return {
    'tender-water': spec.water,
    'tender-coal': spec.coal,
    'shunter:1': point(front.x - spec.shift, front.y, front.z),
    'shunter:-1': point(rear.x - spec.shift, -rear.y, rear.z),
  };
}
function leadingRadius(spec: (typeof expressGeometry)[ExpressKey]) {
  return 'leadingRadius' in spec ? spec.leadingRadius : 0.5;
}
function chassisAnchors(front: boolean, family: ExpressKey) {
  const spec = expressGeometry[family];
  const end = front ? 'front' : 'rear',
    x = front ? spec.front : spec.rear,
    reach = 'bufferReach' in spec ? spec.bufferReach : 0.65,
    endX = x + (front ? reach : -reach);
  return {
    ...axleAnchors(front, family),
    ['buffer:' + end + ':left']: point(endX, -0.875, 1.04),
    ['buffer:' + end + ':right']: point(endX, 0.875, 1.04),
    ['coupling:' + end]: point(x + (front ? 0.46 : -0.46), 0, 1.04),
    ['couplingTrigger:' + end]: point(endX, 0, 1.04),
    ['lamp:' + end + ':left']: { ...s3Lamp(front ? 1 : -1, -1, family), x },
    ['lamp:' + end + ':right']: { ...s3Lamp(front ? 1 : -1, 1, family), x },
    ['drawbar:' + (front ? 'engine' : 'tender')]: point(
      (spec.joint + spec.tenderFront) / 2 - spec.shift,
      0,
      0.98,
    ),
  };
}
function root(
  id: string,
  front: boolean,
  family: ExpressKey,
  spec = expressGeometry[family],
): Part {
  return {
    id,
    parent: family,
    origin: point(),
    shapes: [],
    anchors: {
      ...chassisAnchors(front, family),
      ...(front
        ? {
            ...engineAnchors(spec),
          }
        : tenderAnchors(family)),
    },
  };
}
export const isS3MovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid|sand-lid)$|:(coupling-rods|connecting-rod):/.test(
    id,
  );
function expressPieces(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
  family: ExpressKey,
  vonBorries = false,
) {
  if (family === 'viiiv1') return hartmannParts(variant, m, moving);
  if (family === 's2') return s2Parts(variant, m, moving);
  if (family === 's7') return s7Parts(variant, m, moving);
  if (family === 'p7') return p7Parts(variant, m, moving);
  if (family === 'p10') return p10Parts(variant, m, moving);
  if (family === 'p6') return p6Parts(variant, m, moving);
  if (family === 'xiih2') return rollwagenParts(variant, m, moving);
  const four = family !== 's3' && family !== 'p41' && family !== 'p41o',
    bare = variant === 'chassis';
  const spec = vonBorries ? borries : expressGeometry[family];
  const pieces = wheels(m.rotation, moving, spec) as Part[];
  if (!moving) {
    pieces.push(
      ...frame(family, vonBorries),
      ...(four
        ? erfurtTender(bare, expressGeometry[family])
        : tender(bare, spec.rear, family === 'p41o')),
    );
    if (!bare) pieces.push(...engine(family, vonBorries));
    if (!bare && family.endsWith('o')) pieces.push(oldenburgCabTrim());
    if (family === 's51') pieces.push(...hannoverFittings(bare));
  }
  if (!bare) pieces.push(...lids(m.sand, m.water, family));
  return pieces;
}
export function s3Parts(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
  family: ExpressKey = 's3',
  vonBorries = false,
  pieces = expressPieces(variant, m, moving, family, vonBorries),
): Part[] {
  const spec = vonBorries ? borries : expressGeometry[family];
  const parts: Part[] = [{ id: family, origin: point(), shapes: [] }];
  for (const name of ['engine', 'tender']) {
    if ((variant === 'engine' || variant === 'tender') && name !== variant)
      continue;
    const parent = family + ':' + name;
    parts.push(root(parent, name === 'engine', family, spec));
    for (const p of pieces)
      if (p.parent === 'g3:' + name)
        parts.push({ ...p, id: p.id.replace(/^[^:]+:/, family + ':'), parent });
  }
  if (!moving && variant !== 'engine') parts.push(...rearSteps(family));
  return parts;
}
function rearSteps(family: ExpressKey) {
  const steps = locoShuntingSteps(models[family], family, true);
  for (const p of steps) p.origin = point(expressGeometry[family].rear);
  return steps;
}
export function expressOffset(v: G3Variant, family: ExpressKey) {
  const spec = expressGeometry[family];
  return (
    spec.shift -
    (v === 'engine'
      ? spec.engineCenter
      : v === 'tender'
        ? spec.tenderCenter
        : 0)
  );
}
export const s3DisplayOffset = (v: G3Variant, hot = false) =>
  expressOffset(v, hot ? 's4' : 's3');
export function placedS3Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
  family: ExpressKey = 's3',
  adapt?: (parts: Part[]) => Part[],
  vonBorries = false,
  pieces?: Part[],
) {
  const parts = s3Parts(variant, m, moving, family, vonBorries, pieces);
  const offset = expressOffset(variant, family);
  return placeAssembly(
    { id: family, parts: adapt ? adapt(parts) : parts },
    {},
  ).map((p) => ({
    ...p,
    position: transform(
      { ...p.position, x: p.position.x + offset },
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
}
export const placedS3MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS3Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS4Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's4');
export const placedS4MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS4Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS51Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's51');
export const placedS51MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS51Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedP42Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 'p42');
export const placedP42MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedP42Parts(a, v, m, true).filter((p) => p.shapes.length);
export function placedVIIIV1Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 'viiiv1');
}
export const placedVIIIV1MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedVIIIV1Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedXIIH2Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 'xiih2');
export const placedXIIH2MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedXIIH2Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedP41Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 'p41');
export const placedP41MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedP41Parts(a, v, m, true).filter((p) => p.shapes.length);
export function placedP41OParts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 'p41o').map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) =>
      oldenburgTenderPaint(part.id.includes('rim'), shape),
    ),
  }));
}
export const placedP41OMovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedP41OParts(a, v, m, true).filter((p) => p.shapes.length);
export function placedS52OParts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's52o').map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) =>
      oldenburgTenderPaint(part.id.includes('rim'), shape),
    ),
  }));
}
export const placedS52OMovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS52OParts(a, v, m, true).filter((p) => p.shapes.length);
export function placedS3OParts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's3o').map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) =>
      oldenburgTenderPaint(part.id.includes('rim'), shape),
    ),
  }));
}
export const placedS3OMovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS3OParts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS52Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's52');
export const placedS52MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS52Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS6Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's6');
export const placedS6MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS6Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS2Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's2');
export const placedS2MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS2Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS7Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's7');
export const placedS7MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS7Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedP7Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 'p7');
export const placedP7MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedP7Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedP10Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 'p10');
export const placedP10MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedP10Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedP6Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 'p6');
export const placedP6MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedP6Parts(a, v, m, true).filter((p) => p.shapes.length);
export const placedS102Parts: typeof placedS10Parts = (a, v, m, moving) =>
  placedS3Parts(a, v, m, moving, 's102');
export const placedS102MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS102Parts(a, v, m, true).filter((p) => p.shapes.length);
export function placedS10Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's10');
}
export const placedS10MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS10Parts(a, v, m, true).filter((p) => p.shapes.length);
export function placedS101Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's101');
}
export const placedS101MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS101Parts(a, v, m, true).filter((p) => p.shapes.length);
function engineAnchors(spec: (typeof expressGeometry)[ExpressKey]) {
  const axle = spec.drivers['drive' in spec ? spec.drive : 1];
  const vent = (s: number, z: number) =>
    point(spec.cylinder.x, s * 1.15, 'drive' in spec ? spec.cylinder.z : z);
  return {
    'smoke:chimney': spec.chimney,
    'sand:front': spec.sand,
    'motion:drive-axle': point(axle, 0, spec.radius),
    'bogie:front': point(
      (spec.leading[0] + (spec.leading[1] ?? spec.leading[0])) / 2,
      0,
      leadingRadius(spec),
    ),
    ...expressCrew(spec),
    'steam:valve': spec.valve,
    'steam:cylinder:left': vent(-1, 0.58),
    'steam:cylinder:right': vent(1, 0.67),
  };
}
function axleAnchors(front: boolean, family: ExpressKey) {
  const spec = expressGeometry[family];
  const axles = front ? [...spec.drivers, ...spec.leading] : spec.tenderAxles;
  return {
    ...(front && 'trailing' in spec
      ? {
          ['axle:' + axles.length]: point(
            spec.trailing,
            0,
            spec.trailingRadius,
          ),
        }
      : {}),
    ...Object.fromEntries(
      axles.map((a, i) => [
        'axle:' + i,
        point(
          a,
          0,
          !front
            ? 0.5
            : i < spec.drivers.length
              ? spec.radius
              : leadingRadius(spec),
        ),
      ]),
    ),
  };
}
