import { G2, type SingleLeadingGear } from '../shared/s1-geometry';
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
