import type { GameState, Vehicle } from '../../shared/types';
import { industry } from '../../simulation/industries';
import {
  goodsAwaiting,
  vehiclesAt,
  type NeighbourStation,
} from '../../simulation/neighbour-stock';
import { ownVehicle } from '../../simulation/prices';
import { tonnes } from '../ledger/format';
import { tripText } from './trip-text';
import { ReturnForm } from './ReturnForm';
import type { AppCtx } from '../app/derive';

type Props = { ctx: AppCtx; state: GameState; station: NeighbourStation };

function cargoText(v: Vehicle) {
  return v.load > 1e-6 ? `${tonnes(v.load)} ${v.cargo}` : 'leer';
}

function VehicleRow({ v }: { v: Vehicle }) {
  return (
    <tr>
      <th scope="row">{v.number}</th>
      <td>{v.model.split(' · ')[0]}</td>
      <td>{v.kind === 'locomotive' ? 'Lok' : cargoText(v)}</td>
      <td>{ownVehicle(v) ? 'eigen' : v.owner}</td>
    </tr>
  );
}

function Vehicles({ state, station }: Props) {
  const list = vehiclesAt(state, station.id);
  if (!list.length)
    return <p className="subtle">In {station.name} stehen keine Fahrzeuge.</p>;
  return (
    <table className="ledger-table" aria-label={`Fahrzeuge in ${station.name}`}>
      <thead>
        <tr>
          <th scope="col">Fahrzeug</th>
          <th scope="col">Bauart</th>
          <th scope="col">Ladung</th>
          <th scope="col">Eigentümer</th>
        </tr>
      </thead>
      <tbody>
        {list.map((v) => (
          <VehicleRow key={v.id} v={v} />
        ))}
      </tbody>
    </table>
  );
}

function Goods({ state, station }: Props) {
  const goods = goodsAwaiting(state, station.id);
  if (!goods.length)
    return <p className="subtle">Keine Ware wartet auf Abholung.</p>;
  return (
    <ul className="transfer-goods" aria-label={`Ware in ${station.name}`}>
      {goods.map((g) => (
        <li key={g.id}>
          {tonnes(g.amount)} {g.commodity} für {industry(g.to).name}
        </li>
      ))}
    </ul>
  );
}

function Trips({ ctx, state, station }: Props) {
  const trips = state.transfers.trips.filter(
    (t) => t.neighbourId === station.id,
  );
  if (!trips.length) return null;
  return (
    <section aria-label="Eigene Übergaben">
      <h3>Eigene Übergaben</h3>
      <ul className="transfer-goods">
        {trips.map((t) => (
          <li key={t.id}>
            {tripText(state, t)}
            {t.phase === 'arrived' && <ReturnForm ctx={ctx} trip={t} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NeighbourPanel(props: Props) {
  return (
    <div
      className="neighbour-panel"
      data-testid={`neighbour-${props.station.id}`}
    >
      <Trips {...props} />
      <section aria-label="Fahrzeuge vor Ort">
        <h3>Fahrzeuge vor Ort</h3>
        <Vehicles {...props} />
      </section>
      <section aria-label="Ware zur Abholung">
        <h3>Ware zur Abholung</h3>
        <Goods {...props} />
      </section>
    </div>
  );
}
