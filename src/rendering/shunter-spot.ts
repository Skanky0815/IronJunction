import { rideStyle } from './shunter-ride';
import type { Consist, GameState } from '../shared/types';
import {
  DESCENT,
  DUCK_TIME,
  STAND_TIME as TURN,
  mountAlong,
  offsets,
  returnProgress,
  shunterWagon,
  uncouplingTimes,
} from '../simulation/shunter-uncoupling';
import { blendRig, type RigAngles } from './personnel-rig';
import {
  COUPLE_RIG,
  DUCK_RIG,
  STAND_RIG,
  STEP_DOWN_RIG,
  STEP_RIG,
  ridingRig,
  walkRig,
} from './personnel-rig-poses';

export type GroundPose = 'stand' | 'walk' | 'couple' | 'duck' | 'climb';
export type Face = 1 | -1 | 'in';
type Base = { vehicleId: string; end: 1 | -1; y: 1 | -1 };
export type ShunterSpot =
  | ({ kind: 'mounted' } & Base)
  | ({
      kind: 'ground';
      along: number;
      lateral: number;
      face: { from: Face; to: Face; t: number };
      step: number;
      rig: RigAngles;
      pose: GroundPose;
    } & Base);

const STEP_CYCLE = 0.9;
const BLEND = 0.35;
export const WALK_LATERAL = 1.95;
export const COUPLER_LATERAL = 0.3;

type Mount = NonNullable<ReturnType<typeof shunterWagon>>;

function ends(s: GameState, c: Consist, mount: Mount) {
  const at = offsets(s, c.vehicleIds);
  const platform =
    c.uncoupling!.startAlong ?? mountAlong(s, c.vehicleIds, mount);
  return { platform, joint: at[c.uncoupling!.after] };
}

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => clamp(t) * clamp(t) * (3 - 2 * clamp(t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
const walkPhase = (seconds: number) => (seconds / STEP_CYCLE) % 1;

type Ground = Extract<ShunterSpot, { kind: 'ground' }>;
type Motion = Omit<Ground, 'kind' | keyof Base>;

function at(
  along: number,
  lateral: number,
  rig: RigAngles,
  pose: GroundPose,
  face: Ground['face'],
  step = 0,
): Motion {
  return { along, lateral, rig, pose, face, step };
}

const facing = (from: Face, to: Face, t: number) => ({
  from,
  to,
  t: smooth(t),
});

type Times = ReturnType<typeof uncouplingTimes>;
type Way = { platform: number; joint: number; dir: 1 | -1 };

function walking(e: number, t: Times, w: Way) {
  const p = (e - t.down) / (t.there - t.down);
  const rig = blendRig(
    STAND_RIG,
    walkRig(walkPhase(e - t.down)),
    clamp((e - t.down) / BLEND),
  );
  const along = lerp(w.platform, w.joint, p);
  return at(along, WALK_LATERAL, rig, 'walk', facing(w.dir, w.dir, 1));
}

function duckingIn(e: number, t: Times, w: Way) {
  const p = (e - t.there) / DUCK_TIME;
  const last = walkRig(walkPhase(t.there - t.down));
  const rig = blendRig(last, DUCK_RIG, clamp(p / 0.5));
  const lateral = lerp(WALK_LATERAL, COUPLER_LATERAL, smooth(p));
  const turn = facing(w.dir, 'in', (p * DUCK_TIME) / TURN);
  return at(w.joint, lateral, rig, 'duck', turn);
}

function stepping(q: number) {
  return q < 0.5
    ? blendRig(STEP_RIG, STEP_DOWN_RIG, q * 2)
    : blendRig(STEP_DOWN_RIG, STEP_RIG, (q - 0.5) * 2);
}

function onStep(q: number, platform: number) {
  const p = clamp(q),
    face = facing('in', 'in', 1);
  if (p < 0.45) {
    const k = 1 - 0.5 * smooth(p / 0.45);
    return at(platform, WALK_LATERAL, stepping(p / 0.45), 'climb', face, k);
  }
  if (p < 0.55) return at(platform, WALK_LATERAL, STEP_RIG, 'climb', face, 0.5);
  const r = (p - 0.55) / 0.45,
    k = 0.5 * (1 - smooth(r));
  const rig =
    r < 0.5
      ? blendRig(STEP_RIG, STEP_DOWN_RIG, r * 2)
      : blendRig(STEP_DOWN_RIG, STAND_RIG, (r - 0.5) * 2);
  return at(platform, WALK_LATERAL, rig, 'climb', face, k);
}

function descending(q: number, w: Way) {
  const { start, end } = DESCENT;
  if (q < start) return onStep(0, w.platform);
  if (q < end) return onStep((q - start) / (end - start), w.platform);
  const face = facing('in', w.dir, (q - end) / (1 - end));
  return at(w.platform, WALK_LATERAL, STAND_RIG, 'stand', face);
}

function approach(e: number, t: Times, w: Way, onFoot: boolean) {
  if (e < t.down) {
    if (!onFoot) return descending(e / t.down, w);
    return leavingJoint(e, w.platform);
  }
  return e < t.there ? walking(e, t, w) : duckingIn(e, t, w);
}

function coupling(e: number, t: Times, w: Way) {
  const rig = blendRig(DUCK_RIG, COUPLE_RIG, clamp((e - t.under) / BLEND));
  return at(w.joint, COUPLER_LATERAL, rig, 'couple', facing('in', 'in', 1));
}

function leavingJoint(e: number, joint: number) {
  if (e >= DUCK_TIME) {
    const rig = blendRig(DUCK_RIG, STAND_RIG, smooth((e - DUCK_TIME) / TURN));
    return at(joint, WALK_LATERAL, rig, 'stand', facing('in', 'in', 1));
  }
  const p = e / DUCK_TIME;
  const rig = blendRig(COUPLE_RIG, DUCK_RIG, clamp(p / 0.4));
  const lateral = lerp(COUPLER_LATERAL, WALK_LATERAL, smooth(p));
  return at(joint, lateral, rig, 'duck', facing('in', 'in', 1));
}

function walkingHome(e: number, t: Times, w: Way) {
  const elapsed = e - t.out - TURN;
  const duration = t.home - t.out;
  const left = duration - elapsed;
  const toward = (Math.sign(w.platform - w.joint) || 1) as 1 | -1;
  const blend = smooth(Math.min(elapsed, left) / Math.min(BLEND, duration / 2));
  const rig = blendRig(STAND_RIG, walkRig(walkPhase(elapsed)), blend);
  const along = lerp(w.joint, w.platform, returnProgress(e, t));
  const turn = Math.min(TURN, duration / 2);
  return at(
    along,
    WALK_LATERAL,
    rig,
    'walk',
    facing('in', toward, Math.min(elapsed, left) / turn),
  );
}

function underBuffer(e: number, t: Times, w: Way, split: boolean) {
  if (!split) return coupling(e, t, w);
  if (e < t.out + TURN) return leavingJoint(e - t.split, w.joint);
  if (e < t.home + TURN) return walkingHome(e, t, w);
  return onStep((t.total - e) / (t.total - t.home - TURN), w.platform);
}

function phaseSpot(
  s: GameState,
  c: Consist,
  base: Base,
  mount: Mount,
): ShunterSpot {
  const u = c.uncoupling!,
    t = uncouplingTimes(u),
    e = u.elapsed,
    { platform, joint } = ends(s, c, mount);
  const dir = (Math.sign(joint - platform) || 1) as 1 | -1;
  if (e >= t.total) return { kind: 'mounted', ...base };
  const w = { platform, joint, dir };
  const motion =
    e < t.under
      ? approach(e, t, w, u.startAlong !== undefined)
      : underBuffer(e, t, w, u.split);
  if (motion.step > 0.9) {
    const ride = ridePose(s, base);
    motion.rig = blendRig(motion.rig, ride, smooth((motion.step - 0.9) * 10));
  }
  return { kind: 'ground', ...base, ...motion };
}

export function shunterSpot(s: GameState, c: Consist): ShunterSpot | null {
  const w = shunterWagon(s, c);
  if (!w) return null;
  const base = { vehicleId: w.id, end: w.end, y: w.y };
  return c.uncoupling ? phaseSpot(s, c, base, w) : { kind: 'mounted', ...base };
}

function ridePose(s: GameState, base: Base) {
  const v = s.vehicles[base.vehicleId];
  return ridingRig(
    base.y * v.facing,
    rideStyle(v, base.end),
    base.end * v.facing,
  );
}

export function ridingSpot(s: GameState, c: Consist, base: Base) {
  const mount = shunterWagon(s, c)!;
  return {
    kind: 'ground' as const,
    ...base,
    ...onStep(0, mountAlong(s, c.vehicleIds, mount)),
    rig: ridePose(s, base),
  };
}

export function alongVehicle(s: GameState, c: Consist, along: number) {
  const at = offsets(s, c.vehicleIds);
  const i = Math.max(
    0,
    Math.min(
      c.vehicleIds.length - 1,
      at.findIndex((_, k) => along <= at[k + 1]),
    ),
  );
  const id = c.vehicleIds[i],
    v = s.vehicles[id];
  const fromCenter = along - (at[i] + v.length / 2);
  return { id, localX: -fromCenter * v.facing };
}
