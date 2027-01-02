import { badExpress } from '../shared/bad-express';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
export function badPreview(id: keyof typeof badExpress) {
  const { model, number } = badExpress[id];
  return wagonVehicle(
    wagonClasses.find((c) => c.key === id)!,
    {
      id,
      number: model.split(' ')[0] + ' ' + number,
      owner: 'Bad.St.B.',
      administration: 'baden',
    },
  );
}
