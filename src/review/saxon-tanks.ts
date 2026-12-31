import { saxonTanks } from '../rendering/kessel-plate';
import { standardVariant } from '../simulation/vehicle-variants';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function saxonTankPreview(index: number) {
  const tank = saxonTanks[index];
  const spec = wagonClasses.find((c) => c.key === tank.key)!;
  return wagonVehicle(
    spec,
    {
      id: 'saxp-' + index,
      number: tank.number,
      owner: tank.name,
      administration: 'sachsen',
    },
    { ...standardVariant, brakeCab: tank.cab },
  );
}
