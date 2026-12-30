import { ccDrafts } from '../rendering/cc-vehicle';
import type { bccModels, ccModels } from '../shared/coach-templates';
import type { Vehicle } from '../shared/types';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

const numbers = {
  cc12: 412,
  cc12a: 413,
  bcc05: 305,
  bcc07: 307,
  cc04: 404,
  cc06: 406,
  cc: 252,
};
export function ccPreview(
  id:
    | keyof typeof bccModels
    | keyof typeof ccModels
    | keyof typeof ccDrafts
    | 'cc',
): Vehicle {
  if (id === 'cc12' || id === 'cc12a')
    return {
      ...ccPreview('cc06'),
      id,
      number: 'Erfurt ' + numbers[id],
      model: ccDrafts[id],
    };
  const spec = wagonClasses.find((c) => c.key === id)!;
  return wagonVehicle(spec, {
    id,
    number: 'Erfurt ' + numbers[id],
    owner: 'K.P.E.V.',
    administration: 'preussen',
  });
}
