import { commodityName } from '../../shared/commodity-name';
import { cargoWagonClasses } from '../../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';

function track() {
  const start = { x: 0, y: 0 };
  const end = { x: 60, y: 0 };
  return levelNetwork({ start, end }, [
    {
      id: 'gleis',
      name: 'Testgleis',
      from: 'start',
      to: 'end',
      segments: straight(start, end),
    },
  ]);
}

export function resolveLevel(id: string): TestLevel | undefined {
  const [base, key, commodity, ...rest] = id.split(':');
  if (base !== 'wagenladung' || rest.length) return;
  const wagon = cargoWagonClasses.find((c) => c.key === key);
  const spec = wagon?.goods?.find((g) => g.commodity === commodity);
  if (!wagon || !spec) return;
  const label = wagon.mark + ' · ' + commodityName(spec.commodity);
  return {
    id,
    title: { name: 'Wagenladung', kind: label },
    build() {
      const vehicle = wagonVehicle(wagon, {
        id: 'ladung',
        number: wagon.mark,
        owner: 'Testebene',
      });
      vehicle.kind = loadKind(wagon);
      vehicle.cargo = spec.commodity;
      vehicle.load = Math.min(vehicle.capacity, spec.amount);
      const train = parked(
        'wagen',
        [vehicle.id],
        'gleis',
        30 + vehicle.length / 2,
        label,
      );
      return { ...levelState(track(), [vehicle], [train]), paused: true };
    },
  };
}
