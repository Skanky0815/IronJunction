import { g41Engine, g41Anchors } from './g41-model';
import {
  G1,
  G41,
  G42,
  G43,
  isG4,
  G51,
  G54,
  S1,
  G2,
  P1,
  P2,
  P2M,
  P31M,
  P32,
  singleLeading,
  type SingleFamily,
  type SingleLeadingGear,
} from '../shared/s1-geometry';
import {
  point,
  placeAssembly,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { workshopMotion, workshopParts, swivelDoor } from './workshop-model';
import { locoSlot } from '../shared/shunter-platforms';
import {
  engineBody,
  cabPoint,
  sandHinge,
  sandLid,
  chamberDoor,
  chamberHinge,
} from './s1-body';
import { cabDrop } from './s1-cab';
import { sandPivot, ostbahnLid } from './g1-fittings';
import { unionTender } from './g43-model';
import { compoundTenderTrim } from './g54-details';
import { goodsBody, lifted } from './g51-body';
import { goodsFrame } from './g51-model';
import { g1Frame, g1Tender, g1Body, freightShift } from './g1-model';
import { runningAnchors, endPoints } from './s1-running-anchors';
import { g3CrewAnchors } from './g3-anchors';
import { locoShuntingSteps } from './loco-shunting-steps';
import { s1Frame, s1Wheels } from './s1-frame';
import {
  tenderBody,
  tenderFrame,
  waterHingeFor,
  waterLid,
  tenderDoors,
  tenderHinge,
} from './s1-tender';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';

export type S1Motion = G3Motion & {
  door?: number;
  tenderDoors?: number;
  timing?: { elapsed: number; remaining: number };
};

export function s1Crew(dx = 0) {
  return Object.fromEntries(
    Object.entries(g3CrewAnchors()).map(([k, p]) => {
      const pos = cabPoint(p);
      if (k === 'crew:driver-rest')
        return [k, point(-0.62 + dx, pos.y, pos.z - cabDrop)];
      return [k, { ...pos, x: pos.x + dx }];
    }),
  );
}

export { s1Lamp } from './s1-running-anchors';
const early = (g: SingleLeadingGear) =>
  g === G43 || g === G42 || g === G2 || g === P1 || g === P2 || g === P2M;
const largeTender = (g: SingleLeadingGear) =>
  g === G41 || g === G51 || g === G54;
const shift = (g: SingleLeadingGear) => P32.half - g.half;
function shuntModel(gear: SingleLeadingGear) {
  if (gear === G43) return 'Preußische G 4.3';
  if (gear === G42) return 'Preußische G 4.2';
  if (gear === G41) return 'Preußische G 4.1';
  if (gear === G54) return 'Preußische G 5.4';
  if (gear === G51) return 'Preußische G 5.1';
  if (gear === G2) return 'Preußische G 2';
  if (gear === G1) return 'Preußische G 1';
  if (gear === P31M) return 'Mecklenburgische P 3.1';
  if (gear === P2M) return 'Mecklenburgische P 2';
  if (gear === P1) return 'Preußische P 1';
  if (gear === P2) return 'Preußische P 2';
  return gear === P32 ? 'Preußische P 3.2' : 'Preußische S 1';
}
function tenderTail(g: SingleLeadingGear, s: number) {
  return point(
    largeTender(g)
      ? -6.63 + S1.half - g.half
      : g === G1
        ? -5.68
        : early(g)
          ? -6.42 + shift(g)
          : g === P32
            ? -6.42
            : -6.63,
    s * 1.13,
    g.tankTop - 0.19,
  );
}

function tenderAnchors(g: SingleLeadingGear) {
  const result: Record<string, Vec3> = {
    'water:center': g.water,
    'coal:fill': g.coal,
    'hatch:water': waterHingeFor(g),
  };
  const front = locoSlot(shuntModel(g), 1)!;
  const rear = locoSlot(shuntModel(g), -1)!;
  for (const s of [-1, 1] as const) {
    const side = s < 0 ? 'left' : 'right';
    result['crew:tender:' + side] = point(front.x, s * front.y, front.z);
    result['crew:tender:rear-' + side] = point(rear.x, s * rear.y, rear.z);
    result['door:tender:hinge:' + side] = largeTender(g)
      ? { ...tenderHinge(s, S1), x: tenderHinge(s, S1).x + S1.half - g.half }
      : early(g)
        ? { ...tenderHinge(s, P32), x: tenderHinge(s, P32).x + shift(g) }
        : tenderHinge(s, g);
    result['tail:tender:' + side] = tenderTail(g, s);
  }
  result['shunter:1'] = result['crew:tender:right'];
  result['shunter:-1'] = result['crew:tender:rear-left'];
  return result;
}

function doorPivot(gear: SingleLeadingGear) {
  if (gear === G1) return freightShift(chamberHinge);
  if (gear !== G51 && gear !== G54) return chamberHinge;
  return point(
    chamberHinge.x + G51.chamberShift,
    chamberHinge.y,
    gear === G54 ? G54.boilerZ : G51.boilerZ,
  );
}
function engineAnchors(gear: SingleLeadingGear) {
  if (isG4(gear)) return g41Anchors(gear);
  const crew = s1Crew(gear === G51 || gear === G54 ? G51.cabShift : 0);
  return {
    ...crew,
    'crew:left': crew['crew:fireman'],
    'crew:right': crew['crew:driver'],
    'smoke:chimney': gear.chimney,
    'steam:cylinder': gear.cylinder,
    'steam:cylinder:left': { ...gear.cylinder, y: -gear.cylinder.y },
    'steam:cylinder:right': gear.cylinder,
    'steam:valve': gear.valve,
    'smokebox:hinge': doorPivot(gear),
    'fitting:whistle': cabPoint(
      point(
        gear === G51 || gear === G54 ? 0.294 + G51.cabShift : 0.294,
        0.2,
        gear === G54 ? 3.7 - G54.cabDrop : gear === G51 ? 3.7 : 3.7 - cabDrop,
      ),
    ),
    'sand:front': gear.sand,
    'hatch:sand:front':
      gear === G1
        ? sandPivot
        : { ...sandHinge, x: gear.sand.x, z: gear.sand.z - 0.02 },
  };
}

function anchors(
  engine: boolean,
  chassis: boolean,
  rotation: number,
  gear: SingleLeadingGear,
) {
  const frame: Record<string, Vec3> = engine
    ? {
        'motion:drive-axle': point(
          gear.drivers[gear === P32 || gear === G1 || gear === G2 ? 0 : 1],
          0,
          gear.radius,
        ),
        'drawbar:engine': point(gear.joint + 0.09, 0, 0.97),
      }
    : {
        'drawbar:tender': point(gear.tenderFront - 0.18, 0, 0.97),
        'tender:drawbar': point(gear.tenderFront - 0.18, 0, 0.97),
      };
  const ends = endPoints(engine ? 1 : -1, gear);
  if (chassis)
    for (const id of Object.keys(ends))
      if (/^(lamp|light|tail):/.test(id)) delete ends[id];
  return {
    ...ends,
    ...runningAnchors(engine, rotation, gear),
    ...frame,
    ...(chassis ? {} : engine ? engineAnchors(gear) : tenderAnchors(gear)),
  };
}

export { isS1MovingPart } from './s1-running-anchors';

function tenderComponents(
  variant: G3Variant,
  m: S1Motion,
  moving: boolean,
  gear: SingleLeadingGear,
) {
  if (gear === G1) return g1Tender(variant, m, moving);
  const base = largeTender(gear) ? S1 : early(gear) ? P32 : gear;
  const red = largeTender(gear) || gear === P1 || gear === G2 || isG4(gear);
  const parts: Part[] = moving
    ? []
    : [tenderFrame(base, red, isG4(gear) || gear === G54)];
  if (variant !== 'chassis') {
    parts.push(waterLid(m.water, base), ...tenderDoors(m.tenderDoors, base));
    if (!moving && gear === G54) parts.push(compoundTenderTrim());
    if (!moving && gear === G43) parts.push(unionTender());
    const divided = gear !== P2M && gear !== P31M;
    if (!moving)
      parts.push(...tenderBody(base, red, largeTender(gear), divided));
  }
  if (base === gear) return parts;
  const dx = base.half - gear.half;
  return parts.map((p) => ({
    ...p,
    origin: { ...p.origin, x: p.origin.x + dx },
  }));
}
function staticFrame(gear: SingleLeadingGear) {
  return gear === G54
    ? goodsFrame(G54)
    : gear === G51
      ? goodsFrame()
      : gear === G1
        ? g1Frame()
        : s1Frame(gear);
}
function staticBody(gear: SingleLeadingGear) {
  return gear === G54
    ? goodsBody(G54)
    : gear === G51
      ? goodsBody()
      : gear === G1
        ? g1Body()
        : engineBody(gear);
}
function components(
  variant: G3Variant,
  m: S1Motion,
  moving: boolean,
  family: SingleFamily,
) {
  const gear = singleLeading[family];
  const parts = s1Wheels(m.rotation, moving, gear);
  if (isG4(gear)) {
    parts.push(
      ...g41Engine(variant, m, moving, gear),
      ...tenderComponents(variant, m, moving, gear),
    );
    return labelParts(parts, family);
  }
  if (!moving) {
    const frame = staticFrame(gear);
    parts.push(...frame, ...locoShuntingSteps(shuntModel(gear), 's1', true));
  }
  if (variant !== 'chassis') {
    parts.push(...fittings(gear, m));
    if (!moving) {
      parts.push(...staticBody(gear));
    }
  }
  parts.push(...tenderComponents(variant, m, moving, gear));
  return labelParts(parts, family);
}
function fittings(gear: SingleLeadingGear, m: S1Motion) {
  if (gear === G1)
    return [
      ostbahnLid(m.sand),
      { ...chamberDoor, origin: freightShift(chamberDoor.origin) },
    ];
  const parts = [sandLid(m.sand, gear.sand.x), chamberDoor];
  return gear === G54
    ? parts.map((p) => lifted(p, G54))
    : gear === G51
      ? parts.map((p) => lifted(p))
      : parts;
}
const rootOf = (family: SingleFamily) =>
  family === 'p2m' ? 'p2' : family === 'p31m' ? 'p31' : family;
function labelParts(parts: Part[], family: SingleFamily) {
  const prefix = rootOf(family) + ':';
  return parts.map((p) => ({
    ...p,
    id: p.id.replace(/^[^:]+:/, prefix),
    parent: p.parent?.replace(/^(g3|s1):/, prefix),
  }));
}
export function s1Parts(
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
  family: SingleFamily = 's1',
): Part[] {
  const gear = singleLeading[family];
  const parts = components(variant, m, moving, family);
  const root = rootOf(family);
  const roots: Part[] = [{ id: root, origin: point(), shapes: [] }];
  for (const name of ['engine', 'tender'] as const) {
    if ((variant === 'engine' || variant === 'tender') && variant !== name)
      continue;
    const id = root + ':' + name;
    roots.push({
      id,
      parent: root,
      origin: point(),
      shapes: [],
      anchors: moving
        ? undefined
        : anchors(name === 'engine', variant === 'chassis', m.rotation, gear),
    });
    roots.push(...parts.filter((p) => p.parent === id));
  }
  return roots;
}
export const s1DisplayOffset = (
  variant: G3Variant,
  g: SingleLeadingGear = singleLeading.s1,
) =>
  variant === 'engine'
    ? -g.engineCenter
    : variant === 'tender'
      ? -g.tenderCenter
      : 0;
export function placedS1Parts(
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
  family: SingleFamily = 's1',
) {
  const offset = s1DisplayOffset(variant, singleLeading[family]);
  const parts = s1Parts(variant, m, moving, family);
  const placed = placeAssembly({ id: rootOf(family), parts }, {}).map((p) => ({
    ...p,
    position: transform(
      { ...p.position, x: p.position.x + offset },
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
  if (!m.timing && !m.door) return placed;
  return placed.flatMap((part) => {
    if (part.id !== rootOf(family) + ':smokebox-door') return [part];
    if (m.timing)
      return workshopParts(
        part,
        workshopMotion(m.timing.elapsed, m.timing.remaining),
      );
    return [swivelDoor(part, m.door ?? 0)];
  });
}
export const placedS1MovingParts = (angle: number, m: S1Motion, v: G3Variant) =>
  placedS1Parts(angle, v, m, true).filter((p) => p.shapes.length);

function singleAssembly(family: SingleFamily) {
  const parts: typeof placedP2Parts = (a, v, m, moving) =>
    placedS1Parts(a, v, m, moving, family);
  const movingParts = (a: number, m: S1Motion, v: G3Variant) =>
    parts(a, v, m, true).filter((p) => p.shapes.length);
  return [parts, movingParts] as const;
}
export const [placedG51Parts, placedG51MovingParts] = singleAssembly('g51');
export const [placedG54Parts, placedG54MovingParts] = singleAssembly('g54');
export const [placedG41Parts, placedG41MovingParts] = singleAssembly('g41');
export const [placedG42Parts, placedG42MovingParts] = singleAssembly('g42');
export const [placedG43Parts, placedG43MovingParts] = singleAssembly('g43');
export const [placedG2Parts, placedG2MovingParts] = singleAssembly('g2');
export const [placedG1Parts, placedG1MovingParts] = singleAssembly('g1');
export const [placedP1Parts, placedP1MovingParts] = singleAssembly('p1');
export const [placedP31Parts, placedP31MovingParts] = singleAssembly('p31');
export const [placedP32Parts, placedP32MovingParts] = singleAssembly('p32');
export const placedP2Parts = (
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
) => placedS1Parts(angle, variant, m, moving, 'p2');
export const placedP2MovingParts = (angle: number, m: S1Motion, v: G3Variant) =>
  placedP2Parts(angle, v, m, true).filter((p) => p.shapes.length);
