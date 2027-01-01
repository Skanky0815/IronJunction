import { rostockNumber, rostockTank } from '../shared/rostock-tank';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function rostockPreview(brakeCab: boolean) {
  const key = brakeCab ? 'mffepcab' : 'mffep';
  return wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    {
      id: key,
      number: rostockNumber(key)!,
      owner: rostockTank.owner.join(', '),
    },
  );
}
