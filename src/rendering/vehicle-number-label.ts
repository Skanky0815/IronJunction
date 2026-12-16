import type { CargoOrder, Vehicle } from '../shared/types';
import { wagonNextAction } from '../simulation/wagon-work';

export function vehicleNumber(number: string) {
  return number.replace(/^K\.P\.E\.V\.\s*/, '');
}

export function vehicleNumberLabel(
  vehicle: Vehicle,
  order?: CargoOrder,
  emptyDestination?: string,
) {
  const number = vehicleNumber(vehicle.number);
  if (vehicle.kind !== 'wagon') return number;
  const next = order?.vehicleId === vehicle.id && wagonNextAction(order);
  if (next) return `${number}\n${next.short}`;
  if (!order && emptyDestination) return `${number}\n→ ${emptyDestination}`;
  return number;
}
