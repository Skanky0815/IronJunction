import {
  S1 as g,
  G1,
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
import { g1Frame, g1Tender, g1Body, freightShift } from './g1-model';
import { wheelAnchors } from './g81-anchors';
import { g3CrewAnchors, G3_LAMP_Z } from './g3-anchors';
import { locoShuntingSteps } from './loco-shunting-steps';
import { s1Frame, s1Wheels, s1RodPoints } from './s1-frame';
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

export function s1Crew() {
  return Object.fromEntries(
    Object.entries(g3CrewAnchors()).map(([k, p]) => {
      const pos = cabPoint(p);
      if (k === 'crew:driver-rest')
        return [k, point(-0.62, pos.y, pos.z - cabDrop)];
      return [k, pos];
    }),
  );
}

export function s1Lamp(
  end: number,
  s: number,
  g: SingleLeadingGear = singleLeading.s1,
) {
  return point(end > 0 ? g.front : g.rear, s * 0.95, G3_LAMP_Z);
}

function endPoints(end: number, g: SingleLeadingGear) {
  const name = end > 0 ? 'front' : 'rear';
  const points: Record<string, Vec3> = {
    ['coupling:' + name]: point(
      (end > 0 ? g.front : g.rear) + end * 0.46,
      0,
      1.04,
    ),
    ['couplingTrigger:' + name]: point(end * g.half, 0, 1.04),
    ['tail:round:' + name]: point(end * (g.half + 0.02), end * 0.875, 1.05),
  };
  for (const s of [-1, 1]) {
    const suffix = name + ':' + (s < 0 ? 'left' : 'right');
    const p = s1Lamp(end, s, g);
    points['lamp:' + suffix] = p;
    points['light:' + suffix] = { ...p, x: p.x + end * 0.105 };
    points['tail:' + suffix] = { ...p, z: p.z + 0.16 };
    points['buffer:' + suffix] = point(end * g.half, s * 0.875, 1.05);
  }
  return points;
}

function runningAnchors(
  engine: boolean,
  rotation: number,
  gear: SingleLeadingGear,
) {
  const part = engine ? 'engine' : 'tender';
  const axles = !engine
    ? gear.tenderAxles
    : gear.leading === undefined
      ? gear.drivers
      : [...gear.drivers, gear.leading];
  const result: Record<string, Vec3> = wheelAnchors(part, axles);
  axles.forEach((x, i) => {
    const radius = !engine
      ? g.tenderRadius
      : x === gear.leading
        ? gear.leadingRadius
        : gear.radius;
    result['axle:' + part + ':' + i] = point(x, 0, radius);
  });
  if (engine)
    for (const s of [-1, 1]) {
      const { rear, pin, shoe } = s1RodPoints(s, rotation, gear);
      result['motion:crank:rear:' + s] = rear;
      result['motion:crank:front:' + s] = pin;
      result['motion:crosshead:' + s] = shoe;
    }
  return result;
}

const early = (g: SingleLeadingGear) => g === P1 || g === P2 || g === P2M;
const shift = (g: SingleLeadingGear) => P32.half - g.half;
const shuntModel = (gear: SingleLeadingGear) =>
  gear === G1
    ? 'Preußische G 1'
    : gear === P31M
      ? 'Mecklenburgische P 3.1'
      : gear === P2M
        ? 'Mecklenburgische P 2'
        : gear === P1
          ? 'Preußische P 1'
          : gear === P2
            ? 'Preußische P 2'
            : gear === P32
              ? 'Preußische P 3.2'
              : 'Preußische S 1';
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
    result['door:tender:hinge:' + side] = early(g)
      ? { ...tenderHinge(s, P32), x: tenderHinge(s, P32).x + shift(g) }
      : tenderHinge(s, g);
    result['tail:tender:' + side] = point(
      g === G1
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
  result['shunter:1'] = result['crew:tender:right'];
  result['shunter:-1'] = result['crew:tender:rear-left'];
  return result;
}

function engineAnchors(gear: SingleLeadingGear) {
  const crew = s1Crew();
  return {
    ...crew,
    'crew:left': crew['crew:fireman'],
    'crew:right': crew['crew:driver'],
    'smoke:chimney': gear.chimney,
    'steam:cylinder': gear.cylinder,
    'steam:cylinder:left': { ...gear.cylinder, y: -gear.cylinder.y },
    'steam:cylinder:right': gear.cylinder,
    'steam:valve': gear.valve,
    'smokebox:hinge': gear === G1 ? freightShift(chamberHinge) : chamberHinge,
    'fitting:whistle': cabPoint(point(0.294, 0.2, 3.7 - cabDrop)),
    'sand:front': gear.sand,
    'hatch:sand:front':
      gear === G1 ? sandPivot : { ...sandHinge, x: gear.sand.x },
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
          gear.drivers[gear === P32 || gear === G1 ? 0 : 1],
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

export const isS1MovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid|sand-lid|smokebox-door)$|:(tender-door|coupling-rods|connecting-rod|eccentric):/.test(
    id,
  );

function tenderComponents(
  variant: G3Variant,
  m: S1Motion,
  moving: boolean,
  gear: SingleLeadingGear,
) {
  if (gear === G1) return g1Tender(variant, m, moving);
  const base = early(gear) ? P32 : gear;
  const parts: Part[] = moving ? [] : [tenderFrame(base, gear === P1)];
  if (variant !== 'chassis') {
    parts.push(waterLid(m.water, base), ...tenderDoors(m.tenderDoors, base));
    if (!moving) parts.push(...tenderBody(base, gear === P1));
  }
  if (!early(gear)) return parts;
  return parts.map((p) => ({
    ...p,
    origin: { ...p.origin, x: p.origin.x + shift(gear) },
  }));
}
function components(
  variant: G3Variant,
  m: S1Motion,
  moving: boolean,
  family: SingleFamily,
) {
  const gear = singleLeading[family];
  const parts = s1Wheels(m.rotation, moving, gear);
  if (!moving)
    parts.push(
      ...(gear === G1 ? g1Frame() : s1Frame(gear)),

      ...locoShuntingSteps(shuntModel(gear), 's1', true),
    );
  if (variant !== 'chassis') {
    parts.push(
      gear === G1 ? ostbahnLid(m.sand) : sandLid(m.sand, gear.sand.x),

      gear === G1
        ? { ...chamberDoor, origin: freightShift(chamberDoor.origin) }
        : chamberDoor,
    );
    if (!moving) parts.push(...(gear === G1 ? g1Body() : engineBody(gear)));
  }
  parts.push(...tenderComponents(variant, m, moving, gear));
  return labelParts(parts, family);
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

export const placedP31Parts = (
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
) => placedS1Parts(angle, variant, m, moving, 'p31');
export const placedP31MovingParts = (
  angle: number,
  m: S1Motion,
  v: G3Variant,
) => placedP31Parts(angle, v, m, true).filter((p) => p.shapes.length);
export const placedP32Parts = (
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
) => placedS1Parts(angle, variant, m, moving, 'p32');
export const placedP32MovingParts = (
  angle: number,
  m: S1Motion,
  v: G3Variant,
) => placedP32Parts(angle, v, m, true).filter((p) => p.shapes.length);
export const placedG1Parts: typeof placedP2Parts = (a, v, m, moving) =>
  placedS1Parts(a, v, m, moving, 'g1');
export const placedG1MovingParts = (angle: number, m: S1Motion, v: G3Variant) =>
  placedG1Parts(angle, v, m, true).filter((p) => p.shapes.length);
export const placedP1Parts: typeof placedP2Parts = (a, v, m, moving) =>
  placedS1Parts(a, v, m, moving, 'p1');
export const placedP1MovingParts = (angle: number, m: S1Motion, v: G3Variant) =>
  placedP1Parts(angle, v, m, true).filter((p) => p.shapes.length);
export const placedP2Parts = (
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
) => placedS1Parts(angle, variant, m, moving, 'p2');
export const placedP2MovingParts = (angle: number, m: S1Motion, v: G3Variant) =>
  placedP2Parts(angle, v, m, true).filter((p) => p.shapes.length);
