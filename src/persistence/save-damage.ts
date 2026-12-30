import type { Vehicle } from '../shared/types';
import { DEFECTS } from '../simulation/locomotive-damage';
import { wearsOut } from '../simulation/locomotive-condition';

const WARNINGS = ['water', 'empty', 'slag', 'smokebox', 'cylinder'];

export function validTrouble(v: Vehicle, known: Vehicle) {
  const t = v.trouble;
  if (v.loan !== known.loan) return false;
  if (t === undefined) return true;
  return (
    !!t &&
    wearsOut(v) &&
    (t.defect === undefined || Object.hasOwn(DEFECTS, t.defect)) &&
    Array.isArray(t.warned) &&
    new Set(t.warned).size === t.warned.length &&
    t.warned.every((w) => WARNINGS.includes(w)) &&
    Number.isFinite(t.dryMeters) &&
    t.dryMeters >= 0 &&
    (t.buffers === undefined || t.buffers === true)
  );
}
