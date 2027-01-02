import { rostockKeys } from '../shared/rostock-tank';
import { privateWagon, bayTankStep } from '../shared/private-wagons';
import { a1Keys, a1StandX, a1Center } from '../shared/saxon-a1';
import { a10Keys, a10StepInset } from '../shared/saxon-a10';
import { shortWagonKeys } from '../shared/saxon-a6';
import { isSsmlModel, ssmlStair } from '../shared/ssml-geometry';
import { saxonStyle } from '../shared/flat-wagon-variants';
import { saxonTankKeys } from '../shared/saxon-tanks';
import { isBadExpress } from '../shared/bad-express';
import { isThreeAxle, isSaloon, salonStep } from '../shared/three-axle-coaches';
import { isSaxCoach } from '../shared/sax-express';
import { bay243Step } from '../shared/bay243';
import {
  BAY339_STEP,
  isBay339,
  BAY339_LENGTH,
  BAY339_EXTENSION,
} from '../shared/bay339';
import { talbotFor } from '../shared/el-talbot';
import { FRONT_STEP } from '../shared/shunter-platforms';
import { bayStep, hasBayEntrance } from '../shared/bay-coach-step';
import { stairKeys, cabStairStand } from '../shared/wagon-stairs';
import { staffCall } from './level-voices';
import { baggageStep } from '../shared/baggage-steps';
import type { Consist, GameState, Vehicle, Uncoupling } from '../shared/types';
import { localKey } from '../shared/bay-local-spec';
import {
  workDeckStand,
  shortWorkStand,
  shelterStand,
  tankDeckStand,
  ostbahnStand,
  sax416Stand,
  sax316Stand,
  oqrStand,
  sax447Stand,
  segStand,
  bayPlatformStand,
} from '../shared/open-wagon-stands';
import {
  localDeck,
  postStand,
  gwlStand,
  locoSlot,
  SHUNTER_PLATFORMS,
} from '../shared/shunter-platforms';
import { wagonClass } from './wagon-classes';
import { radio } from './radio';
import type { CommandOf } from './engine-command-types';

export const CLIMB_TIME = 2;
export const WALK_SPEED = 1.2;
export const COUPLER_WORK = 5;
export const DUCK_TIME = 1.5;
export const STAND_TIME = CLIMB_TIME - DUCK_TIME;
export const DESCENT = { start: 0.1, end: 0.85 };
export const RETURN_STATUS = 'Fritz ist auf dem Rückweg';

type Mount = {
  id: string;
  end: 1 | -1;
  y: 1 | -1;
  side: 1 | -1 | 0;
  index: number;
};

const locoIndex = (s: GameState, ids: string[]) =>
  ids.findIndex((id) => s.vehicles[id].kind === 'locomotive');

export function hasPlatform(s: GameState, id: string | undefined) {
  const v = id ? s.vehicles[id] : undefined;
  if (!v || v.kind === 'locomotive') return false;
  const key = wagonClass(v.model)?.key ?? '';
  return !!key && SHUNTER_PLATFORMS.has(key);
}

const hasLadder = (s: GameState, id: string) =>
  !!locoSlot(s.vehicles[id].model, 1);

export function outermost(s: GameState, ids: string[]): Mount | null {
  const li = locoIndex(s, ids);
  if (li < 0) return null;
  const side = li < ids.length - 1 ? 1 : -1;
  const i = side > 0 ? ids.length - 1 : 0;
  if (i === li) return null;
  const id = ids[i];
  const end = (-side * s.vehicles[id].facing) as 1 | -1;
  return { id, end, y: end, side, index: i };
}

function locoMount(s: GameState, c: Consist): Mount | null {
  const li = locoIndex(s, c.vehicleIds);
  if (li < 0 || c.vehicleIds.length !== 1) return null;
  const id = c.vehicleIds[li];
  if (!hasLadder(s, id)) return null;
  const end = c.shunterEnd ?? (-s.vehicles[id].facing as 1 | -1);
  return { id, end, y: c.shunterSide ?? end, side: 0, index: li };
}

export function shunterWagon(s: GameState, c: Consist): Mount | null {
  if (c.movementMode !== 'shunt' || c.offstage) return null;
  const w = outermost(s, c.vehicleIds);
  if (w) return hasPlatform(s, w.id) ? w : null;
  return locoMount(s, c);
}

export function offsets(s: GameState, ids: string[]) {
  const out = [0];
  for (const id of ids) out.push(out.at(-1)! + s.vehicles[id].length);
  return out;
}

function bay339Slot(v: Vehicle, end: 1 | -1) {
  const x =
    end < 0 && v.brakeCab
      ? -BAY339_LENGTH / 2 + BAY339_EXTENSION / 2 - BAY339_STEP.x
      : end * (v.length / 2 - 0.65 + FRONT_STEP.reach);
  return { x };
}
function wagonSlot(v: Vehicle, end: 1 | -1) {
  if (talbotFor(v.model)) return { x: end * (v.length / 2 - 1.02) };
  const t = privateWagon(v.model);
  if (t) return privateSlot(t, end);
  const key = wagonClass(v.model)?.key ?? '';
  if (key === 'mffec3')
    return { x: ((end > 0 ? 4.99 : -5.35 - FRONT_STEP.reach) * v.length) / 12 };
  if (end > 0 && a1Keys.includes(key)) return { x: a1StandX - a1Center };
  if (end > 0 && v.brakeCab && a10Keys.includes(key))
    return { x: v.length / 2 - 0.65 - a10StepInset };
  if (key.startsWith('eloqr'))
    return oqrStand(v.length, end, key === 'eloqrcab');
  if (key.startsWith('sax416')) return sax416Stand(v.length, end, !!v.brakeCab);
  if (/^(mffeg|mffen|bay258|bay301|elgm|sax(316|322))/.test(key))
    return sax316Stand(v.length, end, !!v.brakeCab);
  if (/^sax(447|349|484)/.test(key))
    return sax447Stand(v.length, end, key.endsWith('cab'));
  if (key === 'seg' || key === 'segcab')
    return segStand(v.length, end, !!v.brakeCab);
  if (key === 'bay243') return bay243Step(end);
  if (isBay339(v.model)) return bay339Slot(v, end);
  const gable = key === 'bay309' || key === 'bay309cab';
  if (gable || key === 'bay313' || key === 'bay313cab')
    return ostbahnStand(v.length, end, !!v.brakeCab, gable);
  if (saxonStyle(key) || ['bay349', 'bay351', 'bay356', 'bay358'].includes(key))
    return bayPlatformStand(v.length, end, !!v.brakeCab);
  return otherSlot(v, end, key);
}
function privateSlot(
  t: NonNullable<ReturnType<typeof privateWagon>>,
  end: 1 | -1,
) {
  if (t.cargo === 'Spiritus') return bayTankStep(end, end);
  return tankSlot(t.length, t.stand !== 'none', end);
}
function tankSlot(length: number, stand: boolean, end: 1 | -1) {
  const beam = length / 2 - 0.65;
  return end > 0 && stand
    ? tankDeckStand(beam)
    : { x: end * (beam + FRONT_STEP.reach) };
}
function otherSlot(v: Vehicle, end: 1 | -1, key: string) {
  if (rostockKeys.includes(key)) return tankSlot(v.length, !!v.brakeCab, end);
  if (end > 0 && isSsmlModel(v.model)) return ssmlStair;
  if (end > 0 && key === 'mffe4920') return shortWorkStand;
  if (end > 0 && key === 'xplatform') return workDeckStand;
  if (end > 0 && v.brakeCab && shortWagonKeys.includes(key))
    return shelterStand(v.length / 2 - 0.65);
  if (
    end > 0 &&
    v.brakeCab &&
    (key === 'kessel' || saxonTankKeys.includes(key))
  )
    return tankDeckStand(v.length / 2 - 0.65);
  if (isSaloon(key)) return salonStep(key, end);
  if (key === 'gwl') return gwlStand(end);
  if (key === 'pwpostl') return postStand(end);
  const local = localKey(v.model);
  if (local) return localDeck(local, end);
  if (
    isBadExpress(key) ||
    isThreeAxle(key) ||
    isSaxCoach(key) ||
    hasBayEntrance(v.model)
  )
    return bayStep(v.length, end);
  if (end > 0 && v.brakeCab && stairKeys.includes(key))
    return cabStairStand(1, v.length / 2 - 0.65);
  return baggageStep(key, end);
}
export function mountAlong(s: GameState, ids: string[], m: Mount) {
  const at = offsets(s, ids),
    v = s.vehicles[m.id];
  const slot =
    v.kind === 'locomotive' ? locoSlot(v.model, m.end) : wagonSlot(v, m.end);
  if (slot) return at[m.index] + v.length / 2 - slot.x * v.facing;
  return m.index === ids.length - 1 ? at.at(-1)! : at[m.index];
}

function remaining(s: GameState, c: Consist, after: number) {
  const li = locoIndex(s, c.vehicleIds);
  return li < after ? c.vehicleIds.slice(0, after) : c.vehicleIds.slice(after);
}

export function uncouplingTimes(u: Pick<Uncoupling, 'walk' | 'back'>) {
  const down = CLIMB_TIME,
    there = down + u.walk / WALK_SPEED,
    under = there + DUCK_TIME,
    split = under + COUPLER_WORK,
    out = split + DUCK_TIME,
    home = out + u.back / WALK_SPEED;
  return { down, there, under, split, out, home, total: home + CLIMB_TIME };
}

export function returnProgress(
  e: number,
  t: ReturnType<typeof uncouplingTimes>,
) {
  if (e <= t.out + STAND_TIME) return 0;
  if (e >= t.home + STAND_TIME) return 1;
  return (e - t.out - STAND_TIME) / (t.home - t.out);
}

export function approachJoint(
  s: GameState,
  c: Consist,
  from: Mount,
  joint: number,
) {
  const u = c.uncoupling;
  const platform = mountAlong(s, c.vehicleIds, from);
  const walk = Math.abs(joint - platform);
  if (!u) return { walk, elapsed: 0 };
  if (!u.split) throw Error('Der Rangierer arbeitet noch an der Kupplung.');
  const t = uncouplingTimes(u);
  if (u.elapsed >= t.home + STAND_TIME) {
    const remaining = (t.total - u.elapsed) / (t.total - t.home - STAND_TIME);
    const phase = DESCENT.start + (DESCENT.end - DESCENT.start) * remaining;
    return { walk, elapsed: CLIMB_TIME * phase };
  }
  const origin = offsets(s, c.vehicleIds)[u.after];
  const startAlong =
    origin + (platform - origin) * returnProgress(u.elapsed, t);
  return {
    startAlong,
    elapsed: Math.min(CLIMB_TIME, u.elapsed - t.split),
    walk: Math.abs(joint - startAlong),
  };
}

function locoTarget(
  s: GameState,
  c: Consist,
  from: Mount,
  after: number,
): Mount | null {
  const li = locoIndex(s, c.vehicleIds),
    id = c.vehicleIds[li],
    facing = s.vehicles[id].facing;
  if (!hasLadder(s, id)) return null;
  const end = (li < after ? -facing : facing) as 1 | -1;
  const world = from.y * s.vehicles[from.id].facing;
  return { id, end, y: (world * facing) as 1 | -1, side: 0, index: li };
}

function targetOf(s: GameState, c: Consist, after: number, from: Mount) {
  const rest = outermost(s, remaining(s, c, after));
  if (rest)
    return hasPlatform(s, rest.id) ? { mount: rest, loco: false } : null;
  const loco = locoTarget(s, c, from, after);
  return loco ? { mount: loco, loco: true } : null;
}

function plan(s: GameState, c: Consist, after: number) {
  const from = shunterWagon(s, c);
  const li = locoIndex(s, c.vehicleIds);
  if (!from || from.side === 0 || from.index < after === li < after)
    return null;
  const target = targetOf(s, c, after, from);
  if (!target) return null;
  const joint = offsets(s, c.vehicleIds)[after];
  const back = target.loco
    ? Math.abs(joint - mountAlong(s, c.vehicleIds, target.mount))
    : 0;
  return { from, target: target.mount, joint, back };
}

export function beginUncoupling(s: GameState, c: Consist, after: number) {
  const u = c.uncoupling;
  if (u && !u.split) {
    if (!u.kind && u.after === after) return true;
    throw Error('Fritz arbeitet noch an der Kupplung.');
  }
  const route = plan(s, c, after);
  if (!route && u)
    throw Error('An dieser Stelle erst nach dem Aufsteigen trennen.');
  if (!route) return false;
  c.uncoupling = {
    after,
    ...approachJoint(s, c, route.from, route.joint),
    back: route.back,
    fromId: route.from.id,
    wagonId: route.target.id,
    end: route.target.end,
    side: route.target.y,
    vehicleIds: [...c.vehicleIds],
    split: false,
  };
  c.status = 'Rangierer kuppelt ab';
  return true;
}

export type SplitNow = (s: GameState, c: Consist, after: number) => void;

function split(s: GameState, c: Consist, u: Uncoupling, splitNow: SplitNow) {
  delete c.uncoupling;
  delete u.startAlong;
  splitNow(s, c, u.after);
  const kept = s.consists.find((x) => x.vehicleIds.includes(u.wagonId))!;
  if (kept.vehicleIds.length === 1) {
    kept.shunterEnd = u.end;
    kept.shunterSide = u.side;
  }
  kept.uncoupling = {
    ...u,
    split: true,
    after: kept === c ? kept.vehicleIds.length : 0,
    vehicleIds: [...kept.vehicleIds],
  };
  kept.status = RETURN_STATUS;
}

function confirm(s: GameState, c: Consist, u: Uncoupling) {
  delete c.uncoupling;
  const joined = u.kind === 'couple';
  c.status = joined ? 'Wagen angekuppelt' : 'Wagen abgestellt';
  radio(
    s,
    {
      role: 'driver',
      ...staffCall(s, 'shunter'),
      targets: [{ kind: 'vehicle', id: u.wagonId }],
      notice: true,
    },
    `${joined ? 'Wagen angekuppelt' : 'Wagen abgestellt'}. Fritz ist wieder auf der Bühne.`,
    'success',
  );
}

function unchanged(c: Consist, u: Uncoupling) {
  return (
    c.target === null &&
    c.speed === 0 &&
    JSON.stringify(c.vehicleIds) === JSON.stringify(u.vehicleIds)
  );
}

export type ShunterWork = {
  split: SplitNow;
  join: (s: GameState, c: Consist, u: Uncoupling) => void;
  drive: (s: GameState, command: CommandOf<'driveTo'>) => void;
};

function advance(s: GameState, c: Consist, dt: number, work: ShunterWork) {
  const u = c.uncoupling!;
  if (!unchanged(c, u)) return void delete c.uncoupling;
  u.elapsed += dt;
  const times = uncouplingTimes(u);
  if (!u.split && u.elapsed >= times.split)
    return u.kind === 'couple'
      ? work.join(s, c, u)
      : split(s, c, u, work.split);
  if (!u.split || u.elapsed < times.total) return;
  confirm(s, c, u);
  if (u.nextGoal) {
    const { edgeId, distance } = u.nextGoal;
    work.drive(s, { type: 'driveTo', consistId: c.id, edgeId, distance });
  }
}

export function tickUncoupling(s: GameState, dt: number, work: ShunterWork) {
  for (const c of [...s.consists]) if (c.uncoupling) advance(s, c, dt, work);
}
