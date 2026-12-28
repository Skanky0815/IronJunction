import { useState } from 'react';
import { TrainFront } from 'lucide-react';
import type { Consist, GameState, LineEngineJob } from '../../shared/types';
import type { VehicleProps } from '../app/derive';
import {
  freeLineEngine,
  lineEngineReason,
  lineFormation,
  exitSide,
} from '../../simulation/line-engine-plan';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { TransferSelect } from './TransferSelect';

function loadDestination(s: GameState, group: Consist) {
  const stations = neighbourStations(s.network);
  const order = s.orders.find(
    (o) =>
      group.vehicleIds.includes(o.vehicleId) &&
      stations.some((station) => station.id === o.to),
  );
  return order?.to ?? stations[0]?.id ?? '';
}

function crewCost(s: GameState, group: Consist, neighbourId: string) {
  const engine = freeLineEngine(s);
  const side = engine && exitSide(s, group, neighbourId);
  return side
    ? lineFormation(s, engine, side.vehicleIds, neighbourId).crewCost
    : 0;
}

function DestinationField({
  state,
  value,
  change,
}: {
  state: GameState;
  value: string;
  change: (id: string) => void;
}) {
  return (
    <label className="transfer-form-field">
      <span>Zielbahnhof</span>
      <TransferSelect value={value} onChange={(e) => change(e.target.value)}>
        {neighbourStations(state.network).map((station) => (
          <option key={station.id} value={station.id}>
            {station.name}
          </option>
        ))}
      </TransferSelect>
    </label>
  );
}

function RequestForm({ ctx, vehicle, consist }: VehicleProps) {
  const s = ctx.state;
  const [chosen, setChosen] = useState<string | null>(null);
  const neighbourId = chosen ?? loadDestination(s, consist);
  const reason = lineEngineReason(s, consist, neighbourId);
  const cost = reason ? 0 : crewCost(s, consist, neighbourId);
  const send = () =>
    ctx.command({
      type: 'handToLineEngine',
      locomotiveId: freeLineEngine(s)!,
      vehicleId: vehicle.id,
      neighbourId,
    });
  return (
    <div className="pickup-request">
      <DestinationField state={s} value={neighbourId} change={setChosen} />
      <button className="primary full" disabled={!!reason} onClick={send}>
        <TrainFront size={16} aria-hidden="true" />
        An Streckenlok übergeben{cost ? ` (−${cost} M)` : ''}
      </button>
      {reason && <small>{reason}</small>}
    </div>
  );
}

function jobText(phase: LineEngineJob['phase']) {
  if (phase === 'coupling') return 'Die Streckenlok setzt sich vor den Zug.';
  if (phase === 'brakeTest')
    return 'Bremsprobe läuft, danach fährt der Zug ab.';
  return 'Der Zug ist zur Abfahrt gemeldet.';
}

export function LineEngineRequest(props: VehicleProps) {
  const engines = props.ctx.state.transfers.lineEngines;
  if (!engines || props.consist.offstage) return null;
  const job = engines.jobs.find(
    (x) => x.phase !== 'home' && x.wagonIds.includes(props.vehicle.id),
  );
  if (job)
    return (
      <p role="status">
        {jobText(job.phase)} {job.waitReason}
      </p>
    );
  if (
    props.consist.vehicleIds.some(
      (id) => props.ctx.state.vehicles[id].kind === 'locomotive',
    )
  )
    return null;
  return <RequestForm {...props} />;
}
