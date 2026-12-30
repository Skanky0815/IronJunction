import { useState } from 'react';
import { TrainFront } from 'lucide-react';
import { DEFECTS, defectCost } from '../../simulation/locomotive-damage';
import { bufferCost, defectOf } from '../../simulation/locomotive-condition';
import {
  RESCUE_FEE,
  loanEngine,
  rescueReason,
  rescueStations,
} from '../../simulation/rescue';
import {
  stationById,
  type NeighbourStation,
} from '../../simulation/neighbour-stock';
import { openTrip } from '../../simulation/transfer-depart';
import { mark } from '../ledger/format';
import { TransferSelect } from '../transfers/TransferSelect';
import { tripText } from '../transfers/trip-text';
import type { AppCtx, VehicleProps } from './derive';

function ArrivingEngine({ ctx }: { ctx: AppCtx }) {
  const engine = loanEngine(ctx.state)!;
  const trip = openTrip(ctx.state, engine.id);
  return (
    <p role="status">
      {trip ? tripText(ctx.state, trip) : 'Die Abschlepplok steht bereit.'}
    </p>
  );
}

type SourceProps = {
  stations: NeighbourStation[];
  value: string;
  change: (id: string) => void;
};

function RescueSource({ stations, value, change }: SourceProps) {
  return (
    <label className="transfer-form-field">
      <span>Abschlepplok aus</span>
      <TransferSelect value={value} onChange={(e) => change(e.target.value)}>
        {stations.map((station) => (
          <option key={station.id} value={station.id}>
            {station.name}
          </option>
        ))}
      </TransferSelect>
    </label>
  );
}

function RescueRequest({ ctx }: { ctx: AppCtx }) {
  const stations = rescueStations(ctx.state);
  const [chosen, setChosen] = useState(stations[0]?.id ?? '');
  if (loanEngine(ctx.state)) return <ArrivingEngine ctx={ctx} />;
  const reason = rescueReason(ctx.state, chosen);
  const send = () =>
    ctx.command({ type: 'requestRescue', neighbourId: chosen });
  return (
    <div className="pickup-request">
      <RescueSource stations={stations} value={chosen} change={setChosen} />
      <button className="primary full" disabled={!!reason} onClick={send}>
        <TrainFront size={16} aria-hidden="true" />
        Abschlepplok anfordern (−{RESCUE_FEE} M)
      </button>
      {reason && <small>{reason}</small>}
    </div>
  );
}

function BentBuffers({ vehicle }: Pick<VehicleProps, 'vehicle'>) {
  if (!vehicle.trouble?.buffers) return null;
  return (
    <p className="subtle">
      <b>Puffer beschädigt.</b> Reparatur bei der nächsten Werkstatt:{' '}
      {mark(bufferCost(vehicle), 0)}.
    </p>
  );
}

export function Breakdown({ ctx, vehicle, consist }: VehicleProps) {
  if (vehicle.loan)
    return (
      <p className="subtle">
        Abschlepplok aus {stationById(ctx.state.network, vehicle.loan)?.name}.
        Schicke sie als Lz oder Übergabe zurück, wenn du fertig bist.
      </p>
    );
  const defect = defectOf(vehicle);
  if (!defect) return <BentBuffers vehicle={vehicle} />;
  if (consist.offstage) return null;
  const cost = defectCost(vehicle);
  const { name, remedy } = DEFECTS[defect];
  return (
    <section className="breakdown" aria-label="Schaden">
      <p role="alert">
        <b>{name}.</b> {remedy}
        {cost > 0 && ` Reparatur: ${mark(cost, 0)}.`}
      </p>
      <RescueRequest ctx={ctx} />
    </section>
  );
}
