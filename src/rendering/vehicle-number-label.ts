import type { CargoOrder, Vehicle } from '../shared/types';
import { siteIndustry } from '../simulation/industries';

export function vehicleNumber(number: string) {
  return number.replace(/^K\.P\.E\.V\.\s*/, '');
}

export function vehicleNumberLabel(vehicle: Vehicle, order?: CargoOrder) {
  const number = vehicleNumber(vehicle.number);
  if (vehicle.kind !== 'wagon' || order?.vehicleId !== vehicle.id)
    return number;
  if (order.phase === 'ready') return `${number}\nBereit zur Übergabe`;
  if (order.phase === 'pending' || order.phase === 'working')
    return `${number}\n→ ${siteIndustry(order.site).name}`;
  return number;
}
