import { S1 as g } from '../shared/s1-geometry';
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
import { wheelAnchors } from './g81-anchors';
import { g3CrewAnchors, G3_LAMP_Z } from './g3-anchors';
import { locoShuntingSteps } from './loco-shunting-steps';
import { s1Frame, s1Wheels, s1RodPoints } from './s1-frame';
import {
  tenderBody,
  tenderFrame,
  waterHinge,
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

export function s1Lamp(end: number, s: number) {
  return point(end > 0 ? g.front : g.rear, s * 0.95, G3_LAMP_Z);
}

function endPoints(end: number) {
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
    const p = s1Lamp(end, s);
    points['lamp:' + suffix] = p;
    points['light:' + suffix] = { ...p, x: p.x + end * 0.105 };
    points['tail:' + suffix] = { ...p, z: p.z + 0.16 };
    points['buffer:' + suffix] = point(end * g.half, s * 0.875, 1.05);
  }
  return points;
}

function runningAnchors(engine: boolean, rotation: number) {
  const part = engine ? 'engine' : 'tender';
  const axles = engine ? [...g.drivers, g.leading] : g.tenderAxles;
  const result: Record<string, Vec3> = wheelAnchors(part, axles);
  axles.forEach((x, i) => {
    const radius = !engine
      ? g.tenderRadius
      : x === g.leading
        ? g.leadingRadius
        : g.radius;
    result['axle:' + part + ':' + i] = point(x, 0, radius);
  });
  if (engine)
    for (const s of [-1, 1]) {
      const { rear, pin, shoe } = s1RodPoints(s, rotation);
      result['motion:crank:rear:' + s] = rear;
      result['motion:crank:front:' + s] = pin;
      result['motion:crosshead:' + s] = shoe;
    }
  return result;
}

function tenderAnchors() {
  const result: Record<string, Vec3> = {
    'water:center': g.water,
    'coal:fill': g.coal,
    'hatch:water': waterHinge,
  };
  const front = locoSlot('Preußische S 1', 1)!;
  const rear = locoSlot('Preußische S 1', -1)!;
  for (const s of [-1, 1] as const) {
    const side = s < 0 ? 'left' : 'right';
    result['crew:tender:' + side] = point(front.x, s * front.y, front.z);
    result['crew:tender:rear-' + side] = point(rear.x, s * rear.y, rear.z);
    result['door:tender:hinge:' + side] = tenderHinge(s);
    result['tail:tender:' + side] = point(-6.63, s * 1.13, g.tankTop - 0.19);
  }
  result['shunter:1'] = result['crew:tender:right'];
  result['shunter:-1'] = result['crew:tender:rear-left'];
  return result;
}

function engineAnchors() {
  const crew = s1Crew();
  return {
    ...crew,
    'crew:left': crew['crew:fireman'],
    'crew:right': crew['crew:driver'],
    'smoke:chimney': g.chimney,
    'steam:cylinder': g.cylinder,
    'steam:cylinder:left': { ...g.cylinder, y: -g.cylinder.y },
    'steam:cylinder:right': g.cylinder,
    'steam:valve': g.valve,
    'smokebox:hinge': chamberHinge,
    'fitting:whistle': cabPoint(point(0.294, 0.2, 3.7 - cabDrop)),
    'sand:front': g.sand,
    'hatch:sand:front': sandHinge,
  };
}

function anchors(engine: boolean, chassis: boolean, rotation: number) {
  const frame: Record<string, Vec3> = engine
    ? {
        'motion:drive-axle': point(g.drivers[1], 0, g.radius),
        'drawbar:engine': point(g.joint + 0.09, 0, 0.97),
      }
    : {
        'drawbar:tender': point(g.tenderFront - 0.18, 0, 0.97),
        'tender:drawbar': point(g.tenderFront - 0.18, 0, 0.97),
      };
  const ends = endPoints(engine ? 1 : -1);
  if (chassis)
    for (const id of Object.keys(ends))
      if (/^(lamp|light|tail):/.test(id)) delete ends[id];
  return {
    ...ends,
    ...runningAnchors(engine, rotation),
    ...frame,
    ...(chassis ? {} : engine ? engineAnchors() : tenderAnchors()),
  };
}

export const isS1MovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid|sand-lid|smokebox-door)$|:(tender-door|coupling-rods|connecting-rod|eccentric):/.test(
    id,
  );

function components(variant: G3Variant, m: S1Motion, moving: boolean) {
  const parts = s1Wheels(m.rotation, moving);
  if (!moving)
    parts.push(
      ...s1Frame(),
      tenderFrame(),
      ...locoShuntingSteps('Preußische S 1', 's1', true),
    );
  if (variant !== 'chassis') {
    parts.push(
      sandLid(m.sand),
      waterLid(m.water),
      chamberDoor,
      ...tenderDoors(m.tenderDoors),
    );
    if (!moving) parts.push(...engineBody(), ...tenderBody());
  }
  return parts.map((p) => ({
    ...p,
    id: p.id.replace(/^[^:]+:/, 's1:'),
    parent: p.parent?.replace(/^g3:/, 's1:'),
  }));
}
export function s1Parts(
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
): Part[] {
  const parts = components(variant, m, moving);
  const roots: Part[] = [{ id: 's1', origin: point(), shapes: [] }];
  for (const name of ['engine', 'tender'] as const) {
    if ((variant === 'engine' || variant === 'tender') && variant !== name)
      continue;
    const id = 's1:' + name;
    roots.push({
      id,
      parent: 's1',
      origin: point(),
      shapes: [],
      anchors: moving
        ? undefined
        : anchors(name === 'engine', variant === 'chassis', m.rotation),
    });
    roots.push(...parts.filter((p) => p.parent === id));
  }
  return roots;
}
export const s1DisplayOffset = (variant: G3Variant) =>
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
) {
  const offset = s1DisplayOffset(variant);
  const placed = placeAssembly(
    { id: 's1', parts: s1Parts(variant, m, moving) },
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
  if (!m.timing && !m.door) return placed;
  return placed.flatMap((part) => {
    if (part.id !== 's1:smokebox-door') return [part];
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
