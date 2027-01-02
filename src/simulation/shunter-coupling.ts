import type { Consist, GameState, Uncoupling } from '../shared/types';
import {
  approachJoint,
  hasPlatform,
  mountAlong,
  offsets,
  outermost,
  RETURN_STATUS,
  shunterWagon,
} from './shunter-uncoupling';
import { emit } from './engine-events';

type At = 'front' | 'rear';
export type CoupleNow = (s: GameState, c: Consist, at: At) => void;

function trialTarget(s: GameState, c: Consist, at: At, couple: CoupleNow) {
  const trial = structuredClone(s);
  const copy = trial.consists.find((x) => x.id === c.id)!;
  couple(trial, copy, at);
  const target = outermost(trial, copy.vehicleIds);
  if (target && hasPlatform(trial, target.id)) return target;
  if (c.uncoupling)
    throw Error('Ohne Rangierertritt erst nach dem Aufsteigen kuppeln.');
  return null;
}

export function startCoupling(
  s: GameState,
  c: Consist,
  at: At,
  couple: CoupleNow,
) {
  const from = shunterWagon(s, c);
  if (!from) return false;
  const target = trialTarget(s, c, at, couple);
  if (!target) return false;
  const after = at === 'rear' ? c.vehicleIds.length : 0;
  const joint = offsets(s, c.vehicleIds)[after];
  c.uncoupling = {
    kind: 'couple',
    at,
    after,
    ...approachJoint(s, c, from, joint),
    back: 0,
    fromId: from.id,
    wagonId: target.id,
    end: target.end,
    side: target.y,
    vehicleIds: [...c.vehicleIds],
    split: false,
  };
  c.status = 'Rangierer kuppelt an';
  return true;
}

function tryJoin(s: GameState, c: Consist, at: At, couple: CoupleNow) {
  try {
    couple(s, c, at);
    return true;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Kuppeln nicht möglich.';
    emit(s, message, 'warning');
    return false;
  }
}

export function joinNow(
  s: GameState,
  c: Consist,
  u: Uncoupling,
  couple: CoupleNow,
) {
  delete c.uncoupling;
  delete u.startAlong;
  if (!tryJoin(s, c, u.at ?? 'front', couple)) return;
  const added = c.vehicleIds.length - u.vehicleIds.length;
  const after = u.at === 'rear' ? u.vehicleIds.length : added;
  const target = shunterWagon(s, c);
  const joint = offsets(s, c.vehicleIds)[after];
  const back = target
    ? Math.abs(joint - mountAlong(s, c.vehicleIds, target))
    : 0;
  const vehicleIds = [...c.vehicleIds];
  c.uncoupling = { ...u, split: true, after, back, vehicleIds };
  c.status = RETURN_STATUS;
}
