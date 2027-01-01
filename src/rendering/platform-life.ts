import { point, transform, type PlacedPart } from './modular/assembly';
import { placedStationPerson } from './station-people-model';
import { placedPersonnel } from './personnel-model';
import { liftingPose } from './milk-truck';
import { jacket } from './loading-posture';
import { mailBag } from './shed-life';
import { rampCart } from './ramp-handoff';
import { phase } from './forwarding-life';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import type { PlatformJob } from './platform-exchange';

const cart = rampCart();
const caseShapes = freightCrate(-0.3, -0.225, 0, CRATE_SIZES.small);
const linear = (t: number) => Math.max(0, Math.min(1, t));
function traveller(job: PlatformJob, t: number) {
  const approach = linear((t - 1) / 3);
  const board = phase(t, 4.55, 5.55);
  const step =
    approach > 0 && approach < 1 ? Math.floor(approach * 48) % 16 : -1;
  const angle =
    (job.dir > 0 ? Math.PI : 0) +
    ((job.sign * job.dir * Math.PI) / 2) * phase(t, 4, 4.55);
  const at = point(
    job.dir * 3.1 * (1 - approach),
    -job.sign * (job.gap + 0.2) * board,
    board * 0.98,
  );
  return placedStationPerson('traveller', at, angle, true, 'original', step);
}
function handler(pathway: ReturnType<typeof path>, t: number) {
  const { walk, lift, reach, height } = pathway;
  const free = phase(t, 6, 6.65) - phase(t, 11, 12);
  const pose = liftingPose(
    reach * (1 - free) + 0.13 * free,
    (height + 0.1) * (1 - free) + 0.84 * free,
    0.44 * (1 - lift) * linear((1 - height) * 4),
    0,
  );
  if (walk > 0 && walk < 1)
    for (const i of [0, 1]) {
      const side = i ? 1 : -1;
      const a = walk * Math.PI * 5;
      const x = side * Math.sin(a),
        z = Math.max(0, side * Math.cos(a));
      pose.feet[i] = point(0.22 * x, side * 0.11, 0.075 * z);
      pose.knees[i] = point(0.12 * x + 0.12 * z, side * 0.11, 0.48);
    }
  const parts = placedPersonnel('brakeman', point(), 0, pose);
  for (const p of parts)
    if (p.id.endsWith(':torso')) p.shapes = jacket(pose, 'brakeman');
  return parts;
}
function path(job: PlatformJob, t: number) {
  const outward = t < 6;
  const u = t % 6;
  const walk = linear((u - 1.6) / 3);
  const travel = outward ? walk : 1 - walk;
  const turn = phase(u, 0.65, 1.55),
    end = phase(u, 4.65, 5.45);
  const lift = phase(u, 0, 0.65) - phase(u, 5.45, 6);
  const door = outward ? end : 1 - turn;
  const dir = job.dir;
  const angle =
    (dir < 0 ? Math.PI : 0) +
    dir *
      job.sign *
      (outward
        ? turn * Math.PI + (end * Math.PI) / 2
        : -Math.PI / 2 + (turn * Math.PI) / 2);
  const at = point(dir * 2.85 * (1 - travel), -job.sign * 0.24 * door, 0);
  const height = 0.73 + 0.22 * lift + door * 0.76 * (1 - lift);
  const reach = 0.62 - 0.16 * lift;
  const load = transform(point(reach, 0, height), at, angle);
  return { walk, lift, reach, height, angle, at, dir, load };
}
function receiver(job: PlatformJob, t: number) {
  const take = phase(t, 5, 6) - phase(t, 6.6, 7.6);
  const pose = liftingPose(0.26 + 0.34 * take, 1 - 0.48 * take, 0.86 * take, 0);
  const at = point(0, -job.sign * (job.gap + 0.26), 1.09);
  const crew = placedPersonnel(
    'fireman',
    at,
    (job.sign * Math.PI) / 2,
    pose,
  ).filter((p) => !p.id.endsWith(':equipment'));
  for (const p of crew) {
    if (p.id.endsWith(':torso')) p.shapes = jacket(pose, 'fireman');
    p.id = 'receiver:' + p.id;
  }
  return crew;
}
function shipment(
  job: PlatformJob,
  t: number,
  angle: number,
  load: PlacedPart['position'],
  shapes: PlacedPart['shapes'],
): PlacedPart {
  const back = phase(t, 6, 7.6);
  const position =
    t <= 6
      ? load
      : t < 7.6
        ? point(
            0,
            -job.sign * (0.86 + (job.gap - 0.86) * back),
            1.49 + 0.46 * back,
          )
        : point(job.dir * 3.47, 0, 0.73);
  const yaw = t <= 6 ? angle + Math.PI / 2 : t < 7.6 ? 0 : Math.PI / 2;
  return { id: 'shipment', angle: yaw, shapes, position, origin: point() };
}
function porter(job: PlatformJob, t: number) {
  const journey = path(job, t);
  const { angle, at, dir, load } = journey;
  const parts = handler(journey, t).map((p) => ({
    ...p,
    position: transform(p.position, at, angle),
    angle: p.angle + angle,
  }));
  parts.push(...receiver(job, t));
  const shapes = job.duty === 'mail' ? mailBag : caseShapes;
  parts.push({
    ...cart,
    position: point(dir * 3.47, 0, 0.73),
    angle: dir > 0 ? 0 : Math.PI,
  });
  parts.push(shipment(job, t, angle, load, shapes));
  return parts;
}
export function exchangeParts(job: PlatformJob): PlacedPart[] {
  const t = Math.floor(job.time * 16) / 16;
  if (job.duty !== 'traveller') return porter(job, t % 12);
  const tick = t % 12;
  return tick < 5.55 && job.remaining > 5.55 - tick ? traveller(job, tick) : [];
}

export function platformExample(duty: PlatformJob['duty']) {
  return {
    key: duty,
    center: point(),
    radius: 5,
    period: 12,
    idle: () => [],
    moving: (time: number) =>
      exchangeParts({
        duty,
        id: 'stop',
        time,
        remaining: 30,
        at: point(),
        gap: 1.18,
        sign: 1,
        dir: -1,
      }),
  };
}
