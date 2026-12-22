import { LoadIcon } from '../common/WagonGoods';
import type { GameState } from '../../shared/types';
import { VehiclePortrait } from '../VehiclePortrait';
import type { OverviewTrain } from './line-overview-view';
import type { VehicleCard } from './line-train';
import '../transfers/transfers.css';

function Card({ state, card }: { state: GameState; card: VehicleCard }) {
  return (
    <li
      className={`transfer-portrait line-vehicle ${card.delivery ? 'is-delivery' : ''}`}
    >
      <VehiclePortrait vehicle={state.vehicles[card.id]} caption={false} />
      <span>{card.number}</span>
      {card.load && (
        <b>
          <LoadIcon vehicle={state.vehicles[card.id]} />
          {card.load}
        </b>
      )}
      {card.target && <small>→ {card.target}</small>}
    </li>
  );
}

function Formation(props: { state: GameState; train: OverviewTrain }) {
  const { state, train } = props;
  if (!train.vehicles)
    return <p className="line-detail-unknown">Verband noch nicht bekannt</p>;
  return (
    <ul className="transfer-portraits line-vehicles" aria-label="Verband">
      {train.vehicles.map((card) => (
        <Card key={card.id} state={state} card={card} />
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
