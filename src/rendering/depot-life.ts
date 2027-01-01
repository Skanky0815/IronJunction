import type { Consist, GameState } from '../shared/types';
import { connectedCoalCrane } from '../simulation/coal-sites';
import { connectedWaterCrane } from '../simulation/water-cranes';
import { connectedSandTower } from '../simulation/sand-service';
import { occupiedPit } from '../simulation/slag-pit';
import { heightAt } from '../simulation/track-height';
import { sample } from '../simulation/geometry';
import { SERVICE_DURATION } from '../simulation/service';
import { coalCraneFrame } from './coal-crane-state';
import { YARD_TOP } from './terrain/yard-plateaus';
import {
  point,
  transform,
  type Vec3,
  type PlacedPart,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { tube } from './platform-primitives';
import { phase } from './forwarding-life';
import { lifeActor } from './life-actor';
import { visibleNear } from './camera-transform';
import type { WorldContext, CameraView } from './world-view-types';

type Duty = 'coal' | 'water' | 'sand' | 'deslag';
type Job = { kind: Duty; origin: Vec3; angle: number; crank: number };
function station(s: GameState, c: Consist, kind: Duty): Job | undefined {
  const id = c.vehicleIds[0];
  if (kind === 'deslag') return slagJob(s, c);
  const coal = kind === 'coal' ? connectedCoalCrane(s, id) : undefined;
  const site =
    coal ??
    (kind === 'sand'
      ? connectedSandTower(s, id)?.site
      : kind === 'water'
        ? connectedWaterCrane(s, id)?.site
        : undefined);
  if (!site) return;
  const z = site.z + (kind === 'sand' ? YARD_TOP : 0);
  const crank = coal ? coalCraneFrame(s, coal).frame.bucketZ * 8 : 0;
  return {
    kind,
    origin: point(site.ground.x, site.ground.y, z),
    angle: kind === 'water' ? 0 : site.restAngle,
    crank,
  };
}
export function depotJob(s: GameState, c: Consist) {
  const service = c.service;
  if (
    !service ||
    service.kind === 'repair' ||
    service.kind === 'smokebox' ||
    service.remaining <= 0
  )
    return;
  const job = station(s, c, service.kind);
  const duration = service.coal?.duration ?? SERVICE_DURATION[service.kind];
  return (
    job && {
      ...job,
      elapsed: duration - service.remaining,
      remaining: service.remaining,
    }
  );
}
const positions = {
  water: [-0.43, -0.83, Math.PI / 2],
  sand: [0, 1.31, -Math.PI / 2],
  coal: [-1.08, 0, 0],
  deslag: [0, -2.14, Math.PI / 2],
};
function operate(job: Job, t: number) {
  const p = personnelPose('driver');
  const wave = Math.sin(t * 2.7);
  const rake = job.kind === 'deslag';
  const lean = rake ? 0.18 + 0.1 * wave : 0.08;
  p.shoulder = point(lean, 0, 1.37 - lean * 0.32);
  p.head = point(lean + 0.04, 0, 1.62 - lean * 0.32);
  for (const i of [0, 1]) {
    const side = i * 2 - 1;
    p.elbows[i] = point(lean + 0.14, 0.29 * side, 1.08 + 0.05 * wave);
    p.hands[i] = point(0.52, 0.14 * side, 1.17 + 0.12 * wave);
    if (job.kind === 'water')
      p.hands[i] = point(
        0.6,
        side * 0.22 * Math.cos(wave),
        1.32 + side * 0.22 * Math.sin(wave),
      );
    if (rake)
      p.hands[i] = point(
        0.37 + 0.4 * i + 0.12 * wave,
        0.04,
        1.06 - i * 0.19 + 0.07 * wave,
      );
  }
  if (job.kind === 'coal') crankPose(p, job.crank);
  return p;
}
function tool(kind: Duty, hand: Vec3): PlacedPart['shapes'] {
  if (kind === 'deslag') {
    const tip = point(hand.x + 1.54, hand.y, hand.z - 0.73);
    return [
      tube(
        point(hand.x - 0.22, hand.y, hand.z + 0.1),
        tip,
        0.023,
        0x423e38,
        'iron',
      ),
      tube(
        tip,
        point(tip.x + 0.04, tip.y, tip.z - 0.14),
        0.036,
        0x342f2b,
        'iron',
      ),
    ];
  }
  if (kind !== 'sand') return [];
  return [-1, 1].map((side) =>
    tube(
      point(0.52, side * 0.14, 0.38),
      point(0.52, side * 0.14, 5.86),
      0.013,
      0x453526,
    ),
  );
}
export function attendant(job: Job, t: number, remaining: number) {
  const [x, y, a] = positions[job.kind];
  const u = phase(Math.min(t, remaining), 0, 1.85);
  const dir = t < remaining ? 1 : -1;
  const path = job.kind === 'coal' ? 0 : job.kind === 'deslag' ? 1.9 : -1.45;
  const shift = path * (1 - u);
  const turn = phase(Math.min(t, remaining), 1.32, 1.85);
  const facing = path * dir > 0 ? (a < 0 ? -Math.PI : Math.PI) : 0;
  const heading = path ? facing + (a - facing) * turn : a;
  const pos = transform(point(x + shift, y), job.origin, job.angle);
  const p = operate(job, t);
  if (path && u < 1) stride(p, u, dir);
  const parts = placedPersonnel('driver', pos, heading + job.angle, p);
  const gear = job.kind === 'deslag' && u < 1 ? [] : tool(job.kind, p.hands[0]);
  if (gear.length)
    parts.push({
      id: 'gear',
      origin: point(),
      position:
        job.kind === 'sand'
          ? transform(point(x, y), job.origin, job.angle)
          : pos,
      angle: job.angle + a,
      shapes: gear,
    });
  return parts;
}
function stride(p: ReturnType<typeof operate>, u: number, dir: number) {
  const blend = 1 - phase(u, 0.77, 1);
  for (const i of [0, 1]) {
    const side = i * 2 - 1,
      wave = dir * side * Math.sin(u * Math.PI * 4) * blend;
    const lift = Math.max(0, side * Math.cos(u * Math.PI * 4)) * blend;
    p.feet[i] = point(0.24 * wave, side * 0.11, 0.08 * lift);
    p.knees[i] = point(0.12 * wave + 0.1 * lift, side * 0.11, 0.47);
    const h = p.hands[i];
    p.hands[i] = point(
      h.x * (1 - blend) - 0.2 * wave,
      side * 0.24 * blend + h.y * (1 - blend),
      h.z * (1 - blend) + 0.82 * blend,
    );
  }
}
export function createDepotLife(ctx: WorldContext) {
  const actors: ReturnType<typeof lifeActor>[] = [];
  return (s: GameState, v: CameraView, reduced: boolean) => {
    let changed = false;
    let count = 0;
    if (v.scale >= 7 && !reduced)
      for (const c of s.consists) {
        if (!c.service) continue;
        const job = depotJob(s, c);
        if (!job || !visibleNear(v, ctx.element, job.origin, 6)) continue;

        const actor = (actors[count] ??= lifeActor(ctx));
        count++;

        const key = c.id + job.kind + ':' + Math.floor(job.elapsed * 12);
        changed =
          actor(key, () => attendant(job, job.elapsed, job.remaining)) ||
          changed;
      }
    for (let i = count; i < actors.length; i++)
      changed = actors[i]('') || changed;
    return changed;
  };
}

function slagJob(s: GameState, c: Consist): Job | undefined {
  const pit = occupiedPit(s, c);
  if (!pit) return;
  const g = s.network.edges[pit.edgeId].geometry,
    d = (pit.low + pit.high) / 2;
  const p = sample(g, d);
  return {
    kind: 'deslag',
    origin: point(p.x, p.y, heightAt(g, d) + YARD_TOP),
    angle: p.angle,
    crank: 0,
  };
}

function crankPose(p: ReturnType<typeof personnelPose>, crank: number) {
  p.hands[0] = point(
    0.51,
    0.23 * Math.cos(crank),
    1.35 + 0.23 * Math.sin(crank),
  );
  p.hands[1] = point(0.23, 0.26, 0.88);
}
