import { freightNeighbours } from '../../simulation/level-freight';
import type { IndustryId, TransferTrip } from '../../shared/types';
import { freightOrigin } from '../../simulation/freight-direction';
import { industry } from '../../simulation/industries';
import { stationById } from '../../simulation/neighbour-stock';
import { trainLabel } from '../../simulation/train-numbers';
import { serviceTrain } from '../../simulation/train-services';
import { branchAt } from '../../simulation/branch-station';
import { clock, type AppCtx } from '../app/derive';
import { SectionHeading } from '../common/DetailHeading';
import { openTransfer } from '../transfers/open-transfer';
import { tripText } from '../transfers/trip-text';
import { NeighbourYardStatus } from './NeighbourYardStatus';
import { NeighbourStock } from './NeighbourStock';
import { NeighbourWagonRequests } from './NeighbourWagonRequests';

type Props = { ctx: AppCtx; id: IndustryId };

function OwnTrip({ ctx, trip }: { ctx: AppCtx; trip: TransferTrip }) {
  const action = trip.phase === 'arrived' ? 'Rückfahrt planen' : 'öffnen';
  return (
    <span className="transfer-chip">
      {tripText(ctx.state, trip)}
      <button
        className="secondary compact"
        aria-label={`${trainLabel(trip.train)} ${action}`}
        onClick={() => openTransfer(ctx, trip.locomotiveId)}
      >
        {action}
      </button>
    </span>
  );
}

function RunningTransfer({ ctx, id }: Props) {
  const { freight } = ctx.state;
  if (!freight || freight.phase === 'complete') return null;
  if (freightOrigin(ctx.state) !== id) return null;
  const train = trainLabel(serviceTrain(ctx.state, 'freight'));
  return (
    <span className="transfer-chip">
      {train ? `${train} unterwegs` : 'Angefordert'}
    </span>
  );
}

export function NeighbourTile({ ctx, id }: Props) {
  const { state } = ctx;
  const neighbourId = yardId(ctx, id);
  const trips = state.transfers.trips.filter((t) => t.neighbourId === id);
  if (!industry(id, state)?.external) return null;
  if (!neighbourId && !trips.length) return null;
  const name = stationById(state.network, id)?.name ?? industry(id, state).name;
  return (
    <div className="freight-request">
      <SectionHeading>Übergabe</SectionHeading>
      <div className="transfer-chips">
        <RelayStatus {...{ ctx, id }} />
        <RunningTransfer {...{ ctx, id }} />
        {trips.map((trip) => (
          <OwnTrip key={trip.id} {...{ ctx, trip }} />
        ))}
      </div>
      {neighbourId && (
        <>
          <NeighbourStock {...{ ctx, neighbourId, name }} />
          <div className="transfer-foot">
            <NeighbourWagonRequests {...{ ctx, neighbourId, name }} />
            <NeighbourYardStatus {...{ state, neighbourId }} />
          </div>
        </>
      )}
    </div>
  );
}

function RelayStatus({ ctx, id }: Props) {
  if (ctx.state.region) return null;
  const run = ctx.state.linked?.freightRun;
  const relay = run?.relay;
  if (relay && (relay.from === id || id === 'lindenau'))
    return (
      <span className="transfer-chip">
        {industry(relay.from, ctx.state).name} → Lindenau ·{' '}
        {relay.wagons.length} Wagen · an {clock(relay.arrival)} · Gleis{' '}
        {relay.track}
      </span>
    );
  return branchAt(ctx.state, id) ? (
    <span>
      Wagen zuerst nach Lindenau anfordern, dort für Falkenried auswählen.
    </span>
  ) : null;
}

function yardId({ state }: AppCtx, id: string) {
  return branchAt(state, id)
    ? id
    : freightNeighbours(state).find((n) => n === id);
}
