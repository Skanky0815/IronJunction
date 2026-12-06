import { freightBrakemanState } from './kit-freight';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { standardVariant } from '../simulation/vehicle-variants';

export function trainBrakemenState() {
  const s = freightBrakemanState();
  const c = s.consists[0];
  const cabs = ['g', 'omk', 'ommk', 'otmmk', 'smlru', 'hhcab'].map(
    (key, index) => {
      const wagon = wagonVehicle(
        wagonClasses.find((spec) => spec.key === key)!,
        {
          id: `bremser-${key}-haus`,
          number: `Bremserprobe ${key}`,
          owner: 'Testgleis',
        },
        { ...standardVariant, brakeCab: true },
      );
      wagon.facing = index % 2 === 0 ? -1 : 1;
      s.vehicles[wagon.id] = wagon;
      return wagon.id;
    },
  );
  c.vehicleIds.splice(2, 0, ...cabs);
  c.id = 'bremsprobe';
  delete s.freight;
  c.status = 'Zugfahrt · Handbremsen besetzt · gemischte Wagenrichtungen';
  return s;
}
