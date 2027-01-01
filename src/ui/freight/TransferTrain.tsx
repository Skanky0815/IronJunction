import { branchAt } from '../../simulation/branch-station';
import type { NeighbourWagonRequest, Vehicle } from '../../shared/types';
import {
  collectionReady,
  stockTransferReason,
  transferService,
} from '../../simulation/neighbour-stock-dispatch';
import type { AppCtx } from '../app/derive';
import { SubHeading } from '../common/DetailHeading';
import { tonnes } from '../ledger/format';
import { VehiclePortrait } from '../VehiclePortrait';
import {
  countText,
  type ReadyVehicle,
  type StockChoice,
} from './use-stock-choice';

type Props = {
  ctx: AppCtx;
  neighbourId: NeighbourWagonRequest['neighbourId'];
  choice: StockChoice;
};

const PIXELS_PER_METRE = 6.5;
const ORDER = { provided: 0, purchase: 1, stock: 2 };

function Portrait({ vehicle }: { vehicle: Vehicle }) {
  return (
    <span
      className="transfer-train-vehicle"
      style={{ width: vehicle.length * PIXELS_PER_METRE }}
    >
      <VehiclePortrait vehicle={vehicle} caption={false} />
    </span>
  );
}

function requestLabel(picked: ReadyVehicle[], collect: boolean) {
  if (picked.length) return `${countText(picked)} anfordern`;
  return collect ? 'Übergabe zum Abholen anfordern' : 'Wagen auswählen';
}

function RequestButton({ ctx, neighbourId, choice }: Props) {
  const { picked } = choice;
  const wagonIds = picked.map((v) => v.id);
  const collect = !picked.length && collectionReady(ctx.state, neighbourId);
  const possible = picked.length > 0 || collect;
  const reason = possible
    ? stockTransferReason(ctx.state, neighbourId, wagonIds)
    : null;
  function send() {
    ctx.command({ type: 'requestStockTransfer', neighbourId, wagonIds });
    choice.reset();
  }
  return (
    <>
      <button
        className="primary"
        disabled={!possible || !!reason}
        onClick={send}
      >
        {picked.length && branchAt(ctx.state, neighbourId)
          ? 'Nach Lindenau anfordern'
          : ctx.state.region?.dispatch && (picked.length || collect)
            ? 'Sonderfahrt · ' + requestLabel(picked, collect)
            : requestLabel(picked, collect)}
      </button>
      {reason && <p>{reason}</p>}
    </>
  );
}

function TrainLength({ length, limit }: { length: number; limit: number }) {
  const share = Math.min(100, (length / limit) * 100);
  return (
    <>
      <span className={`transfer-length ${length > limit ? 'is-over' : ''}`}>
        <i style={{ width: `${share}%` }} />
      </span>
      <span>
        {Math.ceil(length)} von {Math.floor(limit)} m
      </span>
    </>
  );
}

function Picked({ choice }: Pick<Props, 'choice'>) {
  return [...choice.picked]
    .sort((a, b) => ORDER[a.source] - ORDER[b.source])
    .map((ready) => {
      const label = `${ready.vehicle.number} abwählen`;
      return (
        <button
          key={ready.id}
          aria-label={label}
          title={label}
          onClick={() => choice.toggle(ready)}
        >
          <Portrait vehicle={ready.vehicle} />
        </button>
      );
    });
}

export function TransferTrain(p: Props) {
  const { picked } = p.choice;
  const { service, limit } = transferService(p.ctx.state, p.neighbourId);
  const vehicles = [...service, ...picked.map((v) => v.vehicle)];
  const length = vehicles.reduce((sum, v) => sum + v.length, 0);
  const load = picked.reduce((sum, v) => sum + v.vehicle.load, 0);
  return (
    <div className="transfer-train" role="group" aria-label="Dein Übergabezug">
      <SubHeading>Dein Übergabezug</SubHeading>
      <div className="transfer-train-row">
        {service.map((v) => (
          <Portrait key={v.id} vehicle={v} />
        ))}
        <Picked choice={p.choice} />
      </div>
      <div className="transfer-train-sum">
        <span>
          <b>{countText(picked)}</b> · {tonnes(load)} Ladung
        </span>
        <TrainLength {...{ length, limit }} />
        <RequestButton {...p} />
      </div>
    </div>
  );
}
