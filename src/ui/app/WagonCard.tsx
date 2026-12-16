import type { CargoOrder } from '../../shared/types';
import { industry } from '../../simulation/industries';
import { stationById } from '../../simulation/neighbour-stock';
import {
  wagonLocation,
  wagonNextAction,
  wagonOrder,
} from '../../simulation/wagon-work';
import { tonnes } from '../economy/economy-view';
import type { VehicleProps } from './derive';
import { Spec } from './Spec';

function FreightDetails({ order }: { order: CargoOrder }) {
  const next = wagonNextAction(order);
  return (
    <>
      <Spec label="Frachtauftrag">
        {tonnes(order.amount)} {order.commodity}
      </Spec>
      {next && (
        <Spec label="Nächste Aktion">
          {next.action} · {next.place}
        </Spec>
      )}
      <Spec label="Frachtziel">{industry(order.to).name}</Spec>
    </>
  );
}

export function WagonCard({ ctx, vehicle, consist }: VehicleProps) {
  if (vehicle.kind !== 'wagon') return null;
  const state = ctx.state;
  const order = wagonOrder(state, vehicle.id);
  const destination = state.transfers.wagonDestinations[vehicle.id];
  const next = destination
    ? stationById(state.network, destination)?.name
    : null;
  return (
    <>
      <Spec label="Eigentümer">{vehicle.owner}</Spec>
      {vehicle.homeStation && (
        <Spec label="Heimatbahnhof">{vehicle.homeStation}</Spec>
      )}
      <Spec label="Standort">{wagonLocation(state, consist, vehicle.id)}</Spec>
      {order ? (
        <FreightDetails order={order} />
      ) : (
        next && <Spec label="Nächste Aktion">Leerwagen nach {next}</Spec>
      )}
    </>
  );
}
