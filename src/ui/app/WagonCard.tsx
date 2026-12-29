import { WagonGoods, GoodsBadge } from '../common/WagonGoods';
import { regularGoods } from '../common/wagon-goods';
import { tonnes } from '../economy/economy-view';
import type { CargoOrder, GameState } from '../../shared/types';
import { industry } from '../../simulation/industries';
import { stationById } from '../../simulation/neighbour-stock';
import {
  wagonLocation,
  wagonNextAction,
  wagonOrder,
} from '../../simulation/wagon-work';
import type { VehicleProps } from './derive';
import { Spec } from './Spec';

function FreightDetails({
  order,
  state,
}: {
  order: CargoOrder;
  state: GameState;
}) {
  const next = wagonNextAction(order, state);
  return (
    <>
      <Spec label="Frachtauftrag">
        <GoodsBadge id={order.commodity} />
        {order.plan
          ? `${tonnes(order.amount)} von ${tonnes(order.plan)}`
          : tonnes(order.amount)}
      </Spec>
      {next && (
        <Spec label="Nächste Aktion">
          {next.action} · {next.place}
        </Spec>
      )}
      <Spec label="Frachtziel">{industry(order.to, state).name}</Spec>
    </>
  );
}

export function WagonSuitability({ model }: { model: string }) {
  if (!regularGoods(model).length) return null;
  return (
    <Spec label="Geeignet für">
      <WagonGoods models={[model]} />
    </Spec>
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
      <WagonSuitability model={vehicle.model} />
      <Spec label="Eigentümer">{vehicle.owner}</Spec>
      {vehicle.homeStation && (
        <Spec label="Heimatbahnhof">{vehicle.homeStation}</Spec>
      )}
      <Spec label="Standort">{wagonLocation(state, consist, vehicle.id)}</Spec>
      {order ? (
        <FreightDetails state={state} order={order} />
      ) : (
        next && <Spec label="Nächste Aktion">Leerwagen nach {next}</Spec>
      )}
    </>
  );
}
