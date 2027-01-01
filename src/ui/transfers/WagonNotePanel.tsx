import { useChangeSound } from '../sound/useSounds';
import { GoodsLabel } from '../common/WagonGoods';
import { CargoAmount } from '../economy/CargoAmount';
import { operatingRegion, isDistributor } from '../../levels/regions';
import { nextStop, remainingSetOut } from '../../simulation/collection-plan';
import type {
  Consist,
  TransferTrip,
  WagonNote,
  GameState,
} from '../../shared/types';
import {
  canSetWagonDestination,
  wagonNote,
} from '../../simulation/transfer-wagon-note';
import { wagonOrder } from '../../simulation/wagon-work';
import { industry } from '../../simulation/industries';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { TransferSelect } from './TransferSelect';
import type { AppCtx } from '../app/derive';

type Props = {
  ctx: AppCtx;
  consist: Consist;
  neighbourId: string;
  trip: TransferTrip | null;
};

function choose(ctx: AppCtx, wagonIds: string[], neighbourId: string | null) {
  ctx.command({ type: 'setTransferWagonDestination', wagonIds, neighbourId });
}

function WagonDestination({ ctx, id }: { ctx: AppCtx; id: string }) {
  const destination = ctx.state.transfers.wagonDestinations[id];
  useChangeSound(destination, 'stamp', !!destination, id);
  const stations = neighbourStations(ctx.state.network);
  return (
    <TransferSelect
      aria-label={`Ziel ${ctx.state.vehicles[id].number}`}
      value={destination ?? ''}
      onChange={(e) => choose(ctx, [id], e.target.value || null)}
    >
      <option value="">Kein Wagenziel</option>
      {stations.map((station) => (
        <option key={station.id} value={station.id}>
          {station.name}
        </option>
      ))}
    </TransferSelect>
  );
}

export function WagonNotePanel({ ctx, consist, neighbourId, trip }: Props) {
  if (trip?.phase === 'returning' || trip?.phase === 'entering')
    return <ReturnWagonNote ctx={ctx} consist={consist} />;
  return <OutwardWagonNote {...{ ctx, consist, neighbourId, trip }} />;
}

function ReturnWagonNote({ ctx, consist }: Pick<Props, 'ctx' | 'consist'>) {
  const drop = remainingSetOut(ctx.state, consist);
  const wagons = consist.vehicleIds.filter(
    (id) => ctx.state.vehicles[id].kind === 'wagon',
  );
  return (
    <fieldset className="transfer-wagon-note">
      <legend>Güterwagenzettel Rückfahrt</legend>
      {wagons.length === 0 && <p>Lokfahrt ohne Wagen</p>}
      {wagons.map((id) => (
        <div className="transfer-wagon-row" key={id}>
          {ctx.state.vehicles[id].number} ·{' '}
          {visitAction(ctx.state, id, drop) ?? 'Mitnehmen'}
          <WagonNoteCargo
            ctx={ctx}
            orderId={wagonOrder(ctx.state, id)?.id ?? null}
          />
        </div>
      ))}
    </fieldset>
  );
}

function visitAction(s: GameState, vehicleId: string, drop: string[]) {
  if (!s.region?.dispatch?.visit) return null;
  const places = operatingRegion(s).places;
  if (drop.includes(vehicleId))
    return 'Hier absetzen · ' + places[s.levelId!].name;
  if (s.region.dispatch.visit.through.includes(vehicleId))
    return 'Durchgang nach ' + places[nextStop(s)!].name;
  return null;
}

function noteAction(s: GameState, wagon: WagonNote, peer: string) {
  const { destination, setOut } = wagon;
  if (s.region) {
    const places = operatingRegion(s).places;
    if (setOut && places[peer]) return 'Absetzen in ' + places[peer].name;
    if (isDistributor(s) && destination && places[destination])
      return 'Durchgang nach ' + places[destination].name;
  }
  return setOut ? 'Absetzen' : 'Bleibt am Zug';
}

function outwardRows({ ctx, consist, neighbourId, trip }: Props) {
  const drop = remainingSetOut(ctx.state, consist);
  const note = trip?.note ?? wagonNote(ctx.state, consist, neighbourId);
  return note.map((wagon) => {
    const visit = visitAction(ctx.state, wagon.vehicleId, drop);
    return {
      ...wagon,
      action: visit ?? noteAction(ctx.state, wagon, neighbourId),
      editable:
        !visit && !trip && canSetWagonDestination(ctx.state, wagon.vehicleId),
    };
  });
}

function OutwardWagonNote(props: Props) {
  const { ctx, neighbourId, trip } = props;
  const note = outwardRows(props);
  const eligible = note.filter((w) => w.editable).map((w) => w.vehicleId);
  return note.length || trip?.draft?.need ? (
    <fieldset className="transfer-wagon-note">
      <legend>Güterwagenzettel</legend>
      {eligible.length > 1 && (
        <button
          className="secondary"
          onClick={() => choose(ctx, eligible, neighbourId)}
        >
          Alle freien Leerwagen zum Zielbahnhof
        </button>
      )}
      {note.map((wagon) => (
        <div className="transfer-wagon-row" key={wagon.vehicleId}>
          {ctx.state.vehicles[wagon.vehicleId]?.number} · {wagon.action}
          <WagonNoteCargo ctx={ctx} orderId={wagon.orderId} />
          {wagon.editable && (
            <WagonDestination ctx={ctx} id={wagon.vehicleId} />
          )}
        </div>
      ))}
      <WagonNoteStatus trip={trip} />
    </fieldset>
  ) : null;
}

function WagonNoteStatus({ trip }: Pick<Props, 'trip'>) {
  return (
    <>
      {trip?.draft?.need && (
        <p>
          Mitnehmen · {trip.draft.need.count} ×{' '}
          {trip.draft.need.classKey.toUpperCase()} ·{' '}
          <GoodsLabel
            id={trip.draft.need.loaded ? trip.draft.need.commodity : null}
          />
        </p>
      )}
      {trip?.tracks && (
        <p>
          Aufnahme {trip.tracks.receiving}
          {trip.tracks.setOut && ` · Absetzen ${trip.tracks.setOut}`}
        </p>
      )}
    </>
  );
}

function WagonNoteCargo({
  ctx,
  orderId,
}: {
  ctx: AppCtx;
  orderId: string | null;
}) {
  const order = ctx.state.orders.find((o) => o.id === orderId);
  return order ? (
    <small>
      <CargoAmount order={order} /> · {industry(order.to, ctx.state).name}
    </small>
  ) : null;
}
