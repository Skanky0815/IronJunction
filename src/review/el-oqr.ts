import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
import { elNumber } from '../simulation/wagon-classes-el';

export function elOqrWagon(braked: boolean, mode = 'empty') {
  const key = braked ? 'eloqrcab' : 'eloqr';
  const c = wagonClasses.find((w) => w.key === key)!;
  const number = elNumber(key, 1);
  const v = wagonVehicle(c, { id: 'eloqr-' + number, number, owner: 'E.L.' });
  v.facing = 1;
  if (mode === 'coal' || mode === 'half') {
    v.cargo = 'Kohle';
    v.load = c.capacity * (mode === 'coal' ? 1 : 0.5);
  }
  return v;
}
