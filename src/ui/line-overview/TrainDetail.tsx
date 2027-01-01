import { LoadIcon } from '../common/WagonGoods';
import { districtUnits } from './district-units';
import { vehicleCards } from './line-train';
import type { GameState, Vehicle } from '../../shared/types';
import { VehiclePortrait } from '../VehiclePortrait';
import type { OverviewTrain } from './line-overview-view';
import type { VehicleCard } from './line-train';
import '../transfers/transfers.css';

function Card({ vehicle, card }: { vehicle: Vehicle; card: VehicleCard }) {
  return (
    <li
      className={`transfer-portrait line-vehicle ${card.delivery ? 'is-delivery' : ''}`}
    >
      <VehiclePortrait vehicle={vehicle} caption={false} />
      <span>{card.number}</span>
      {card.load && (
        <b>
          <LoadIcon vehicle={vehicle} />
          {card.load}
        </b>
      )}
      {card.target && <small>→ {card.target}</small>}
    </li>
  );
}

function Formation(props: { state: GameState; train: OverviewTrain }) {
  const { state, train } = props;
  const units = train.manifest ? districtUnits(train, state) : train.units;
  const cars = units?.length
    ? vehicleCards(state, units, false)
    : train.vehicles;
  const fleet = units?.length
    ? Object.fromEntries(units.map((v) => [v.id, v]))
    : state.vehicles;
  if (!cars)
    return <p className="line-detail-unknown">Verband noch nicht bekannt</p>;
  return (
    <ul className="transfer-portraits line-vehicles" aria-label="Verband">
      {cars.map((card) => (
        <Card key={card.id} vehicle={fleet[card.id]} card={card} />
      ))}
    </ul>
  );
}

function Deliveries({ train }: { train: OverviewTrain }) {
  if (!train.deliveries.length) return null;
  return (
    <ul className="line-detail-deliveries" aria-label="Zustellung">
      {train.deliveries.map((row) => (
        <li key={row}>{row}</li>
      ))}
    </ul>
  );
}

export function TrainDetail(props: { state: GameState; train: OverviewTrain }) {
  const { state, train } = props;
  return (
    <>
      <h3>
        {train.label} <small>{train.category}</small>
      </h3>
      <p>
        {train.route} · {train.status}
      </p>
      <Deliveries train={train} />
      <Formation state={state} train={train} />
    </>
  );
}
