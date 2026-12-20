import { purchasedVehicle } from '../simulation/procurement';
import { locomotiveClass } from '../simulation/locomotive-classes';

export function s1Vehicle() {
  const c = locomotiveClass('Preußische S 1')!;
  const vehicle = purchasedVehicle({
    id: 's1-501',
    model: c.model,
    serial: 1,
    time: 0,
    visit: null,
    pickup: null,
  });
  return { ...vehicle, number: c.number };
}
