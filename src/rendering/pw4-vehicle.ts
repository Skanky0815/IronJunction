import { saxBaggage, saxLateBaggage } from '../shared/sax-baggage';
import { bayBaggage } from '../shared/bay-baggage';
import { PW4 } from './pw4-spec';
import { wagonClass } from '../simulation/wagon-classes';
import type { Vehicle } from '../shared/types';
import { PW4_TEMPLATES } from '../shared/pw4-templates';
import type { Pw4Variant } from './pw4-spec';
export function pw4VehicleVariant(
  v: Pick<Vehicle, 'model'>,
): Pw4Variant | undefined {
  if (v.model === saxLateBaggage.model) return 'sax241b';
  if (v.model === saxBaggage.model) return 'sax241a';
  if (v.model === bayBaggage.model) return 'bay06';
  if (wagonClass(v.model)?.key === 'post4u') return 'postal';
  return Object.values(PW4_TEMPLATES).find(
    (s) => v.model === `${s.mark} · ${s.name}`,
  )?.variant;
}
export const isPw4Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'coach'
    ? pw4VehicleVariant(v) !== undefined
    : v.kind === 'wagon' && pw4VehicleVariant(v) === 'postal';

export const pw4Pivot = (v: Pick<Vehicle, 'model'>) =>
  v.model === saxBaggage.model || v.model === saxLateBaggage.model
    ? saxBaggage.pivot
    : v.model === bayBaggage.model
      ? bayBaggage.pivot
      : PW4.bogie;
