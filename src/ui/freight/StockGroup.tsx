import type { GameState } from '../../shared/types';
import { commodityName } from '../../shared/commodity-name';
import { industry } from '../../simulation/industries';
import { wagonClass } from '../../simulation/wagon-classes';
import { SubHeading } from '../common/DetailHeading';
import { LoadIcon } from '../common/WagonGoods';
import { tonnes } from '../ledger/format';
import { VehiclePortrait } from '../VehiclePortrait';
import {
  countText,
  type ReadyVehicle,
  type StockChoice,
} from './use-stock-choice';

export type Group = { title: string; vehicles: ReadyVehicle[] };
type Props = { state: GameState; group: Group; choice: StockChoice };

function origin(state: GameState, ready: ReadyVehicle) {
  const { source, vehicle, track, destination } = ready;
  if (source !== 'provided')
    return [vehicle.number, track].filter(Boolean).join(' · ');
  const mark = wagonClass(vehicle.model)?.mark;
  return destination
    ? `${mark} · für ${industry(destination, state).name}`
    : mark;
}

function Freight({ vehicle }: Pick<ReadyVehicle, 'vehicle'>) {
  if (vehicle.kind === 'locomotive') return <b>Lok</b>;
  if (!vehicle.load) return <b>leer</b>;
  return (
    <b>
      <LoadIcon vehicle={vehicle} /> {tonnes(vehicle.load)}{' '}
      {commodityName(vehicle.cargo)}
    </b>
  );
}

function StockCard(p: Omit<Props, 'group'> & { ready: ReadyVehicle }) {
  const { state, ready, choice } = p;
  return (
    <button
      role="checkbox"
      aria-checked={choice.checked(ready)}
      className={`stock-card is-${ready.source}`}
      onClick={() => choice.toggle(ready)}
    >
      <VehiclePortrait vehicle={ready.vehicle} caption={false} />
      <Freight vehicle={ready.vehicle} />
      <small>{origin(state, ready)}</small>
    </button>
  );
}

function summary({ vehicles }: Group) {
  const load = vehicles.reduce((sum, v) => sum + v.vehicle.load, 0);
  return [countText(vehicles), load && tonnes(load)]
    .filter(Boolean)
    .join(' · ');
}

export function StockGroup({ state, group, choice }: Props) {
  const all = group.vehicles.every(choice.checked);
  return (
    <div className="stock-group" role="group" aria-label={group.title}>
      <header>
        <SubHeading>{group.title}</SubHeading>
        <small>{summary(group)}</small>
        <button
          aria-label={`${group.title}: ${all ? 'alle abwählen' : 'alle wählen'}`}
          onClick={() => choice.set(group.vehicles, !all)}
        >
          {all ? 'alle abwählen' : 'alle wählen'}
        </button>
      </header>
      <div className="stock-cards">
        {group.vehicles.map((ready) => (
          <StockCard key={ready.id} {...{ state, ready, choice }} />
        ))}
      </div>
    </div>
  );
}
