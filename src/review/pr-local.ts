import { prLocal, type PrLocalKey } from '../shared/pr-local';
import { wagonClasses } from '../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../simulation/wagon-vehicles';
export function prPreview(id: PrLocalKey) {
  const c = prLocal[id];
  const base = wagonClasses.find((w) => w.key === id)!;
  const v = wagonVehicle(base, {
    id,
    number: c.name + ' ' + c.number,
    owner: 'K.P.E.V.',
    administration: 'preussen',
  });
  return { ...v, kind: loadKind(base) };
}
