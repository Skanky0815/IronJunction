import { TransferPath } from './TransferPath';
import { isDistributor } from '../../levels/regions';
import { mixedTargets } from '../../simulation/region-transfer';
import { forwarded } from '../../simulation/level-freight';
import { useState } from 'react';
import { TrainFront } from 'lucide-react';
import type { Consist, GameState, LineEngineJob } from '../../shared/types';
import type { VehicleProps } from '../app/derive';
import {
  freeLineEngine,
  engineFree,
  lineEngineReason,
  lineFormation,
  exitSide,
} from '../../simulation/line-engine-plan';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { TransferSelect } from './TransferSelect';

function loadDestination(s: GameState, group: Consist) {
  const stations = neighbourStations(s.network);
  if (isDistributor(s))
    return (
      stations.find((station) => !mixedTargets(s, group, station.id))?.id ??
      stations[0]?.id ??
      ''
    );
  const order = s.orders.find(
    (o) =>
      group.vehicleIds.includes(o.vehicleId) &&
      stations.some((station) => forwarded(s, station.id, o.to)),
  );
  return (
    stations.find((x) => order && forwarded(s, x.id, order.to))?.id ??
    stations[0]?.id ??
    ''
  );
}

function crewCost(
  s: GameState,
  group: Consist,
  neighbourId: string,
  engine: string,
) {
  const side = engine && exitSide(s, group, neighbourId);
  return side
    ? lineFormation(s, engine, side.vehicleIds, neighbourId).crewCost
    : 0;
}

type Selection = {
  state: GameState;
  value: string;
  change: (id: string) => void;
};

function DestinationField({ state, value, change }: Selection) {
  return (
    <label className="transfer-form-field">
      <span>{isDistributor(state) ? 'Erste Station' : 'Zielbahnhof'}</span>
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

function EngineField({ state, value, change }: Selection) {
  const engines = state.transfers.lineEngines!.engines;
  if (engines.length < 2) return null;
  return (
    <label className="transfer-form-field">
      <span>Übergabelok</span>
      <TransferSelect value={value} onChange={(e) => change(e.target.value)}>
        {!value && <option value="">Keine Lok frei</option>}
        {engines.map(({ locomotiveId: id, stall }) => {
          const free = engineFree(state, id);
          const home = stall ? ' · Stand ' + stall : '';
          return (
            <option key={id} value={id} disabled={!free}>
              {state.vehicles[id].number}
              {home}
              {free ? '' : ' · belegt'}
            </option>
          );
        })}
      </TransferSelect>
    </label>
  );
}

function RequestForm({ ctx, vehicle, consist }: VehicleProps) {
  const s = ctx.state;
  const [chosen, setChosen] = useState<string | null>(null);
  const neighbourId = chosen ?? loadDestination(s, consist);
  const [picked, pick] = useState('');
  const engine = picked || freeLineEngine(s) || '';
  const reason = lineEngineReason(s, consist, neighbourId, engine);
  const cost = reason ? 0 : crewCost(s, consist, neighbourId, engine);
  const send = () =>
    ctx.command({
      type: 'handToLineEngine',
      locomotiveId: engine,
      vehicleId: vehicle.id,
      neighbourId,
    });
  return (
    <div className="pickup-request">
      <EngineField state={s} value={engine} change={pick} />
      <DestinationField state={s} value={neighbourId} change={setChosen} />
      <TransferPath state={s} consist={consist} first={neighbourId} />
      <button className="primary full" disabled={!!reason} onClick={send}>
        <TrainFront size={16} aria-hidden="true" />
        An Streckenlok übergeben{cost ? ` (−${cost} M)` : ''}
      </button>
      {reason && <small>{reason}</small>}
    </div>
  );
}

function jobText(phase: LineEngineJob['phase']) {
  if (phase === 'leavingShed')
    return 'Die Streckenlok rückt über die Drehscheibe aus.';
  if (phase === 'coupling') return 'Die Streckenlok setzt sich vor den Zug.';
  if (phase === 'brakeTest')
    return 'Bremsprobe läuft, danach fährt der Zug ab.';
  return 'Der Zug ist zur Abfahrt gemeldet.';
}

export function LineEngineRequest(props: VehicleProps) {
  const engines = props.ctx.state.transfers.lineEngines;
  if (!engines || props.consist.offstage) return null;
  const job = engines.jobs.find(
    (x) =>
      !['home', 'enteringShed'].includes(x.phase) &&
      x.wagonIds.includes(props.vehicle.id),
  );
  if (job)
    return (
      <p role="status">
        {props.ctx.state.vehicles[job.locomotiveId].number} ·{' '}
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
