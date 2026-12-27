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
  s101: 'Preußische S 10.1',
  s3: 'Preußische S 3',
  s4: 'Preußische S 4',
  s51: 'Preußische S 5.1',
  s52: 'Preußische S 5.2',
  s6: 'Preußische S 6',
};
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
function chassisAnchors(front: boolean, family: ExpressKey) {
  const spec = expressGeometry[family];
  const end = front ? 'front' : 'rear',
    x = front ? spec.front : spec.rear,
    endX = x + (front ? 0.65 : -0.65);
  const axles = front ? [...spec.drivers, ...spec.leading] : spec.tenderAxles;
  return {
    ...Object.fromEntries(
      axles.map((a, i) => [
        'axle:' + i,
        point(a, 0, front && i < spec.drivers.length ? spec.radius : 0.5),
      ]),
    ),
    ['buffer:' + end + ':left']: point(endX, -0.875, 1.04),
    ['buffer:' + end + ':right']: point(endX, 0.875, 1.04),
    ['coupling:' + end]: point(x + (front ? 0.46 : -0.46), 0, 1.04),
    ['couplingTrigger:' + end]: point(endX, 0, 1.04),
    ['lamp:' + end + ':left']: { ...s3Lamp(front ? 1 : -1, -1, family), x },
    ['lamp:' + end + ':right']: { ...s3Lamp(front ? 1 : -1, 1, family), x },
    ['drawbar:' + (front ? 'engine' : 'tender')]: point(-2.13, 0, 0.98),
  };
}
function root(id: string, front: boolean, family: ExpressKey): Part {
  const spec = expressGeometry[family];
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
) {
  const four = family !== 's3',
    bare = variant === 'chassis';
  const spec = expressGeometry[family];
  const pieces = wheels(m.rotation, moving, spec) as Part[];
  if (!moving) {
    pieces.push(
      ...frame(family),
      ...(four ? erfurtTender(bare, spec) : tender(bare)),
    );
    if (!bare) pieces.push(...engine(family));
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
): Part[] {
  const parts: Part[] = [{ id: family, origin: point(), shapes: [] }];
  const pieces = expressPieces(variant, m, moving, family);
  for (const name of ['engine', 'tender']) {
    if ((variant === 'engine' || variant === 'tender') && name !== variant)
      continue;
    const parent = family + ':' + name;
    parts.push(root(parent, name === 'engine', family));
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
) {
  const offset = expressOffset(variant, family);
  return placeAssembly(
    { id: family, parts: s3Parts(variant, m, moving, family) },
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

export function placedS4Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's4');
}
export const placedS4MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS4Parts(a, v, m, true).filter((p) => p.shapes.length);

export function placedS51Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's51');
}
export const placedS51MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS51Parts(a, v, m, true).filter((p) => p.shapes.length);
export function placedS52Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's52');
}
export const placedS52MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS52Parts(a, v, m, true).filter((p) => p.shapes.length);
export function placedS6Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: G3Motion = { rotation: 0 },
  moving = false,
) {
  return placedS3Parts(angle, variant, m, moving, 's6');
}
export const placedS6MovingParts = (a: number, m: G3Motion, v: G3Variant) =>
  placedS6Parts(a, v, m, true).filter((p) => p.shapes.length);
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
    'bogie:front': point((spec.leading[0] + spec.leading[1]) / 2, 0, 0.5),
    ...s3Crew(0, 'deck' in spec ? tenCabLift : 0),
    'steam:valve': spec.valve,
    'steam:cylinder:left': vent(-1, 0.58),
    'steam:cylinder:right': vent(1, 0.67),
  };
}
