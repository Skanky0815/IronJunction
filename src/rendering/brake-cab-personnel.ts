import { brakeCabMount } from './brake-cab-interior';
import { personnelParts } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { placeAssembly, point, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';

const bodies = new Map<string, Part[]>();
function upperBody(
  control: { x: number; y: number; z: number },
  look: number,
  full: boolean,
) {
  const key = [control.x, control.y, control.z, look, Number(full)]
    .map((v) => v.toFixed(5))
    .join('/');
  let body = bodies.get(key);
  if (!body) {
    body = lookingBody(control, look, full);
    if (bodies.size >= 16) bodies.delete(bodies.keys().next().value!);
    bodies.set(key, body);
  }
  return body;
}

export function brakeCabPersonnel(
  parts: PlacedPart[],
  toward: 1 | -1 = 1,
  full = false,
): PlacedPart[] {
  const mount = brakeCabMount(parts);
  if (!mount) return [];
  const wagonAngle = parts.find((part) => !part.parent)?.angle ?? 0;
  return mountedBrakeman(mount, toward, wagonAngle, full);
}

export function mountedBrakeman(
  mount: NonNullable<ReturnType<typeof brakeCabMount>>,
  toward: 1 | -1,
  wagonAngle = 0,
  full = false,
): PlacedPart[] {
  const delta = point(
    mount.control.x - mount.position.x,
    mount.control.y - mount.position.y,
    mount.control.z - mount.position.z,
  );
  const local = transform(delta, point(), -mount.angle);
  const target = wagonAngle + Math.atan2(-0.45, toward) - mount.angle;
  const look = Math.atan2(Math.sin(target), Math.cos(target));
  return placeAssembly(
    { id: 'cab-brakeman', parts: upperBody(local, look, full) },
    {},
  ).map((part) => ({
    ...part,
    position: transform(part.position, mount.position, mount.angle),
    angle: part.angle + mount.angle,
  }));
}

function lookingBody(
  control: { x: number; y: number; z: number },
  look: number,
  full: boolean,
) {
  const turn = look / 2;
  const pose = brakemanPose();
  pose.head = transform(pose.head, point(), -turn);
  pose.hands = [-1, 1].map((side) =>
    transform(
      point(control.x, control.y + side * 0.14, control.z),
      point(),
      -turn,
    ),
  ) as typeof pose.hands;
  return personnelParts('brakeman', pose)
    .filter((part) => visibleBodyPart(part, full))
    .map((part) => {
      if (!part.parent) return { ...part, yaw: turn };
      if (!part.id.endsWith(':head')) return part;
      const pivot = transform(pose.head, point(), look - turn);
      return {
        ...part,
        origin: point(pose.head.x - pivot.x, pose.head.y - pivot.y),
        yaw: look - turn,
      };
    });
}

function visibleBodyPart(part: Part, full: boolean) {
  return full || (!part.id.includes(':leg:') && !part.id.includes(':boot:'));
}
