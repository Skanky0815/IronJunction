import {
  earlyTypes,
  type EarlyKey,
  g12Model,
  type G12Railway,
} from '../shared/g12-family';
import { purchasedVehicle } from '../simulation/procurement';
import { locomotiveClass } from '../simulation/locomotive-classes';

export const g10ElVehicle = () =>
  tenderVehicle('Elsaß-Lothringische G 10', 'g10-elsass-5401');
export const g10lVehicle = () => tenderVehicle('Preußische G 10', 'g10l-5401');
export const g12Vehicle = (r: G12Railway = 'preussen') =>
  tenderVehicle(g12Model(r), r === 'preussen' ? 'g12-5593' : 'g12-' + r);
export function earlyVehicle(id: EarlyKey) {
  return tenderVehicle(earlyTypes[id].model, id);
}
function tenderVehicle(model: string, id: string) {
  const c = locomotiveClass(model)!;
  const vehicle = purchasedVehicle({
    id,
    model: c.model,
    serial: 1,
    time: 0,
    visit: null,
    pickup: null,
  });
  return { ...vehicle, number: c.number };
}

export function elGoodsPreview(key: 'g3' | 'g81') {
  const series = key === 'g3' ? 'G 3' : 'G 8.1';
  return tenderVehicle('Elsaß-Lothringische ' + series, key + '-elsass');
}

export const g81Mecklenburg = () =>
  tenderVehicle('Mecklenburgische G 8.1', 'g81-mecklenburg-481');

export const g3Mecklenburg = () =>
  tenderVehicle('Mecklenburgische G 3', 'g3-mecklenburg-350');
