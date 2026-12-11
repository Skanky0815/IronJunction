import type { Consist, GameState } from '../shared/types';
import { shape } from './save-shape';
import {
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

function invalid(s: GameState, c: Consist) {
  const u = c.uncoupling!;
  if (!shape(u, UNCOUPLING) || badKind(u)) return true;
  const times = uncouplingTimes(u);
  return (
    shunterWagon(s, c)?.id !== (u.split ? u.wagonId : u.fromId) ||
    JSON.stringify(u.vehicleIds) !== JSON.stringify(c.vehicleIds) ||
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
