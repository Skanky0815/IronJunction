import { purchasedVehicle } from '../simulation/procurement';
import { locomotiveClass } from '../simulation/locomotive-classes';

function preview(model: string, id: string, number: string) {
  const c = locomotiveClass(model)!;
  const vehicle = purchasedVehicle({
    id,
    model: c.model,
    serial: 1,
    time: 0,
    visit: null,
    pickup: null,
  });
  return { ...vehicle, number };
}

export const s3Vehicle = () => preview('Preußische S 3', 's3-233', 'S 3 · 233');
export const s4Vehicle = () => preview('Preußische S 4', 's4-52', 'S 4 · 52');
export const s51Vehicle = () =>
  preview('Preußische S 5.1', 's51-505', 'S 5.1 · 505');
export const s52Vehicle = () =>
  preview('Preußische S 5.2', 's52-502', 'S 5.2 · 502');
export const s6Vehicle = () => preview('Preußische S 6', 's6-624', 'S 6 · 624');
export const s10Vehicle = () =>
  preview('Preußische S 10', 's10-1008', 'S 10 · 1008');
export const s101Vehicle = () =>
  preview('Preußische S 10.1', 's101-1108', 'S 10.1 · 1108');
