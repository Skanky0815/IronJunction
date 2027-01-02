import type { Consist, GameState } from '../shared/types';
import { shape } from './save-shape';
import {
  offsets,
  shunterWagon,
  uncouplingTimes,
} from '../simulation/shunter-uncoupling';

const UNCOUPLING = {
  after: 0,
  elapsed: 0,
  walk: 0,
  back: 0,
  fromId: '',
  wagonId: '',
  end: 1,
  side: 1,
  vehicleIds: [''],
  split: true,
};

function invalidJoint(u: NonNullable<Consist['uncoupling']>, length: number) {
  if (u.kind === 'couple') return u.after !== (u.at === 'rear' ? length : 0);
  return !Number.isInteger(u.after) || u.after < 1 || u.after >= length;
}

function badKind(u: NonNullable<Consist['uncoupling']>) {
  if (u.kind === undefined) return u.at !== undefined;
  return u.kind !== 'couple' || !['front', 'rear'].includes(u.at ?? '');
}

function invalidNextGoal(s: GameState, c: Consist) {
  const u = c.uncoupling!;
  const goal = u.nextGoal;
  return (
    goal !== undefined &&
    (!u.split ||
      c.cab ||
      c.journey ||
      c.reverseGoal ||
      !shape(goal, { edgeId: '', distance: 0 }) ||
      !s.network.edges[goal.edgeId] ||
      goal.distance < 0 ||
      goal.distance > s.network.edges[goal.edgeId].geometry.length)
  );
}

function invalidReturn(s: GameState, c: Consist) {
  const u = c.uncoupling!;
  if (u.split)
    return (
      u.startAlong !== undefined ||
      u.elapsed < uncouplingTimes(u).split ||
      !Number.isInteger(u.after) ||
      u.after < 0 ||
      u.after > c.vehicleIds.length
    );
  if (u.startAlong === undefined) return false;
  const at = offsets(s, c.vehicleIds);
  return (
    !Number.isFinite(u.startAlong) ||
    u.startAlong < 0 ||
    u.startAlong > at.at(-1)! ||
    Math.abs(Math.abs(at[u.after] - u.startAlong) - u.walk) > 1e-6
  );
}

function invalid(s: GameState, c: Consist) {
  const u = c.uncoupling!;
  if (!shape(u, UNCOUPLING) || badKind(u)) return true;
  const times = uncouplingTimes(u);
  return (
    shunterWagon(s, c)?.id !== (u.split ? u.wagonId : u.fromId) ||
    JSON.stringify(u.vehicleIds) !== JSON.stringify(c.vehicleIds) ||
    invalidNextGoal(s, c) ||
    invalidReturn(s, c) ||
    c.target !== null ||
    c.speed !== 0 ||
    u.walk < 0 ||
    u.back < 0 ||
    ![1, -1].includes(u.end) ||
    ![1, -1].includes(u.side) ||
    u.elapsed < 0 ||
    u.elapsed > (u.split ? times.total : times.split) ||
    (!u.split && invalidJoint(u, c.vehicleIds.length))
  );
}

export function validateUncoupling(s: GameState, c: Consist) {
  for (const v of [c.shunterEnd, c.shunterSide])
    if (v !== undefined && ![1, -1].includes(v))
      throw Error('Ungültige Rangiererseite.');
  if (c.uncoupling !== undefined && invalid(s, c))
    throw Error('Ungültiger Abkuppelvorgang des Rangierers.');
}
