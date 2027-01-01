import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';

const steps = new Map<number, PlacedPart[]>();
function stride(frame: number) {
  const known = steps.get(frame);
  if (known) return known;
  const a = (frame * Math.PI) / 12;
  const pose = brakemanPose();
  for (const i of [0, 1]) {
    const side = i ? 1 : -1;
    const step = side * Math.sin(a);
    const lift = frame === 24 ? 0 : Math.max(0, side * Math.cos(a));
    pose.feet[i] = point(0.255 * step, side * 0.115, 0.095 * lift);
    pose.knees[i] = point(0.135 * step + 0.12 * lift, side * 0.115, 0.49);
    pose.elbows[i] = point(0.055 - 0.13 * step, side * 0.235, 1.04);
    pose.hands[i] = point(
      0.17 - 0.22 * step,
      side * 0.218,
      0.82 + 0.06 * step * step,
    );
  }
  const parts = placedPersonnel('brakeman', point(), 0, pose);
  steps.set(frame, parts);
  return parts;
}

export function walkWorker(
  id: string,
  from: Vec3,
  to: Vec3,
  seconds: number,
  period: number,
) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  const half = period / 2,
    t = seconds % half;
  const reverse = seconds % period >= half;
  const walk = Math.min(1, t / (half * 0.75));
  const u = reverse ? 1 - walk : walk;
  const pos = point(
    from.x + dx * u,
    from.y + dy * u,
    from.z + (to.z - from.z) * u,
  );
  const turn = Math.min(1, Math.max(0, (t / half) * 5 - 3.85));
  const angle =
    Math.atan2(dy, dx) +
    Math.PI * ((reverse ? 1 : 0) + turn * turn * (3 - 2 * turn));
  const cycles = Math.max(1, Math.round(Math.hypot(dx, dy) / 1.08));
  const frame = walk === 1 ? 24 : Math.round(walk * cycles * 24) % 24;
  return workerAt(id, frame, pos, angle);
}

function workerAt(id: string, frame: number, pos: Vec3, angle: number) {
  return stride(frame).map((p) => ({
    ...p,
    id: id + ':' + p.id,
    position: transform(p.position, pos, angle),
    angle: p.angle + angle,
  }));
}
