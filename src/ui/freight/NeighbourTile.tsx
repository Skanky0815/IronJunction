import type { GameState, IndustryId } from '../../shared/types';
import { industry } from '../../simulation/industries';
import { trainLabel } from '../../simulation/train-numbers';
import { serviceTrain } from '../../simulation/train-services';
import type { AppCtx } from '../app/derive';
import { openTransfer } from '../transfers/open-transfer';
import { tripText } from '../transfers/trip-text';

const FREIGHT_STATION: IndustryId = 'lindenau';

function freightReady(state: GameState) {
  const f = state.freight;
  return !f || (f.phase === 'complete' && state.time >= f.availableAt);
}

function runningLabel(state: GameState) {
  const train = trainLabel(serviceTrain(state, 'freight'));
  return train ? `${train} unterwegs` : 'Angefordert';
}

function ForeignFreight({ ctx }: { ctx: AppCtx }) {
  if (!freightReady(ctx.state)) return <b>{runningLabel(ctx.state)}</b>;
  return (
    <button
      className="primary compact"
      onClick={() =>
        ctx.command({ type: 'requestFreight', drawLocomotive: true })
      }
    >
      Übergabe anfordern
    </button>
  );
}

function OwnTrips({ ctx, id }: { ctx: AppCtx; id: IndustryId }) {
  const trips = ctx.state.transfers.trips.filter((t) => t.neighbourId === id);
  return trips.map((trip) => (
    <button
      key={trip.id}
      className="secondary compact"
      title={tripText(ctx.state, trip)}
      onClick={() => openTransfer(ctx, trip.locomotiveId)}
    >
      {trainLabel(trip.train)} öffnen
    </button>
  ));
}

export function NeighbourTile({ ctx, id }: { ctx: AppCtx; id: IndustryId }) {
  const foreign = id === FREIGHT_STATION;
  const own = ctx.state.transfers.trips.some((t) => t.neighbourId === id);
  if (!industry(id).external || (!foreign && !own)) return null;
  return (
    <div className="kpi-tile freight-request">
      <span>Übergabe</span>
      {foreign && <ForeignFreight ctx={ctx} />}
      <OwnTrips ctx={ctx} id={id} />
    </div>
  );
}
