import { purchasedVehicle } from '../simulation/procurement';
import { locomotiveClass } from '../simulation/locomotive-classes';

export function g10lVehicle() {
  const c = locomotiveClass('Preußische G 10')!;
  const vehicle = purchasedVehicle({
    id: 'g10l-5401',
    model: c.model,
    serial: 1,
    time: 0,
    visit: null,
    pickup: null,
  });
  return { ...vehicle, number: c.number };
}
