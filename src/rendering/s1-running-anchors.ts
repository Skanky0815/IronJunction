import { G3_LAMP_Z } from './g3-anchors';
import {
  G2,
  singleLeading,
  type SingleLeadingGear,
} from '../shared/s1-geometry';
import { point, type Vec3 } from './modular/assembly';
import { wheelAnchors } from './g81-anchors';
import { s1RodPoints } from './s1-frame';

function wheelRadius(gear: SingleLeadingGear, x: number) {
  if (gear === G2 && x === G2.trailing) return G2.trailingRadius;
  return x === gear.leading ? gear.leadingRadius : gear.radius;
}

export function runningAnchors(
  engine: boolean,
  rotation: number,
  gear: SingleLeadingGear,
) {
  const part = engine ? 'engine' : 'tender';
  const axles = !engine
    ? gear.tenderAxles
    : gear === G2
      ? [G2.trailing, ...gear.drivers]
      : gear.leading === undefined
        ? gear.drivers
        : [...gear.drivers, gear.leading];
  const result: Record<string, Vec3> = wheelAnchors(part, axles);
  axles.forEach((x, i) => {
    const radius = engine ? wheelRadius(gear, x) : gear.tenderRadius;
    result['axle:' + part + ':' + i] = point(x, 0, radius);
  });
  if (engine)
    for (const s of [-1, 1]) {
      const { rear, drive, pin, shoe } = s1RodPoints(s, rotation, gear);
      result['motion:crank:rear:' + s] = rear;
      if (gear.drivers.length === 3) result['motion:crank:middle:' + s] = drive;
      result['motion:crank:front:' + s] = pin;
      result['motion:crosshead:' + s] = shoe;
    }
  return result;
}

export const isS1MovingPart = ({ id }: { id: string }) =>
  /:(spokes|counterweight|water-lid|sand-lid|smokebox-door)$|:(tender-door|coupling-rods|connecting-rod|eccentric):/.test(
    id,
  );

export function s1Lamp(
  end: number,
  s: number,
  g: SingleLeadingGear = singleLeading.s1,
) {
  return point(end > 0 ? g.front : g.rear, s * 0.95, G3_LAMP_Z);
}

export function endPoints(end: number, g: SingleLeadingGear) {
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
