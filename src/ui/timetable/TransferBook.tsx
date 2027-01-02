import type { DistrictTrain } from '../../shared/district-freight';
import { depotTasks, returnNumber } from '../../simulation/district-duty';
import type { AppCtx } from '../app/derive';
import { clockMinutes } from '../app/derive';
import { isDistributor, operatingRegion } from '../../levels/regions';
import {
  transferBook,
  wagonTracks,
  guardVans,
} from '../../simulation/transfer-book';
import {
  VISIT_ENGINE,
  localPickups,
  nextStop,
  queuedCars,
  remainingSetOut,
} from '../../simulation/collection-plan';
import { pendingCollection } from '../../simulation/collection-run';
import { unassigned } from '../../simulation/economy-assign';
import { trainLabel } from '../../simulation/train-numbers';
import { tonnes } from '../ledger/format';
import { openTransfer } from '../transfers/open-transfer';
import { transferStaged } from '../../simulation/transfer-staging';
type Props = { ctx: AppCtx };
type Row = ReturnType<typeof transferBook>[number];

type Tracks = ReturnType<typeof wagonTracks>;
type RowProps = Props & { row: Row; tracks: Tracks };

function CarList({ ctx, row, tracks }: RowProps) {
  const s = ctx.state;
  if (!row.ready.length) return <>–</>;
  return (
    <details>
      <summary>{row.ready.length} Wagen</summary>
      {row.ready.map((id) => {
        const car = s.vehicles[id];
        const location = tracks.get(id)?.join(' / ');
        return (
          <small key={id}>
            {location} · {car.number} · {car.cargo}
          </small>
        );
      })}
    </details>
  );
}
function Tonnage({
  orders,
  incoming = false,
}: {
  orders: Row['inbound'];
  incoming?: boolean;
}) {
  const total = new Map<string, number>();
  for (const t of orders) {
    const n = incoming ? t.amount - t.delivered : unassigned(t);
    total.set(t.commodity, (total.get(t.commodity) ?? 0) + n);
  }
  return (
    <td>
      {!total.size
        ? '–'
        : [...total].map(([name, n]) => (
            <small key={name}>
              {name} · {tonnes(n)}
            </small>
          ))}
    </td>
  );
}
function Route({
  route,
  tracks,
}: {
  route: Row['routes'][number];
  tracks: Tracks;
}) {
  if (!route.groups.length) return <small>{route.label}</small>;
  return (
    <details className="transfer-groups">
      <summary>{route.label}</summary>
      <small>Reihung ab Pwg</small>
      <ol>
        {route.groups.map((g) => (
          <li key={g.id}>
            {g.name} · {g.ids.length} Wagen
            <small>
              {[...new Set(g.ids.flatMap((id) => tracks.get(id) ?? []))].join(
                ', ',
              )}
            </small>
          </li>
        ))}
      </ol>
      {route.limit && <small>Aufteilen · {route.limit}</small>}
    </details>
  );
}

function BookRow({ ctx, row, tracks }: RowProps) {
  return (
    <tr>
      <th scope="row">
        {row.name}
        <small>{row.urgent ? 'Unter Mindestbestand' : 'Regelbedarf'}</small>
      </th>
      <td>
        <CarList ctx={ctx} row={row} tracks={tracks} />
      </td>
      <Tonnage orders={row.pending} />
      <Tonnage orders={row.inbound} incoming />
      <td>{row.expected.length ? row.expected.length + ' Wagen' : '–'}</td>
      {isDistributor(ctx.state) && (
        <td>
          {row.routes.map((x) => (
            <Route key={x.label} route={x} tracks={tracks} />
          ))}
        </td>
      )}
    </tr>
  );
}

function VisitOrders({ ctx, drop }: Props & { drop: string[] }) {
  const s = ctx.state;
  const v = s.region!.dispatch!.visit!;
  const next = nextStop(s)!;
  const name = operatingRegion(s).places[next].name;
  const pickups = localPickups(s, next);
  const numbers = (ids: string[]) =>
    ids.map((id) => s.vehicles[id].number).join(', ');
  return (
    <>
      <p>
        Absetzen · {drop.length} Wagen {numbers(drop)}
      </p>
      <p>
        Durchgang · {v.through.length} Wagen {numbers(v.through)}
      </p>
      <p>
        Abholbereit nach {name} · {pickups.length} Wagen{' '}
        {numbers(pickups.map((o) => o.vehicleId))}
      </p>
    </>
  );
}
function Visit({ ctx }: Props) {
  const s = ctx.state;
  const visit = s.region!.dispatch!.visit!;
  const name = operatingRegion(s).places[nextStop(s)!].name;
  const c = s.consists.find((c) => c.vehicleIds.includes(VISIT_ENGINE))!;
  const trip = s.transfers.trips.find((t) => t.locomotiveId === VISIT_ENGINE);
  const eta =
    trip?.phase === 'returning'
      ? 'Ankunft gegen ' + clockMinutes(visit.arrival)
      : null;
  return (
    <div className="passenger-roster">
      <b>
        {trainLabel(trip?.train) || s.vehicles[VISIT_ENGINE].number} · Weiter
        nach {name}
      </b>
      <p>{trip?.waitReason || eta || c.status}</p>
      <VisitOrders ctx={ctx} drop={remainingSetOut(s, c)} />
      {!trip && transferStaged(s, c) && (
        <button
          className="primary"
          onClick={() => openTransfer(ctx, VISIT_ENGINE)}
        >
          Weiterfahrt vorbereiten
        </button>
      )}
    </div>
  );
}
function Requests({ ctx }: Props) {
  const s = ctx.state,
    d = s.region!.dispatch!;
  const pending = pendingCollection(s);
  const first = queuedCars(s)[0]?.transfer?.release;
  const ready = Math.max(
    s.time,
    d.available,
    d.urgent ? 0 : Math.max(d.ready, first ?? 0),
  );
  const message = pending
    ? 'Nächste Zugbildung frühestens ' + clockMinutes(ready) + ' Uhr.'
    : 'Zurzeit keine offene Bedienung.';
  return (
    <div className="passenger-roster">
      <p>{message} Abholbereite Wagen sind automatisch gemeldet.</p>
      <button
        className="secondary"
        disabled={!pending || d.urgent}
        onClick={() => ctx.command({ type: 'expediteCollection' })}
      >
        {d.urgent ? 'Dringlichkeit gemeldet' : 'Sonderübergabe beantragen'}
      </button>
    </div>
  );
}
function GuardVans({ ctx }: Props) {
  const { peak, local } = guardVans(ctx.state);
  return (
    <details>
      <summary>
        Pwg · {local.length} vor Ort ohne Fahrdienst · bis zu {peak}{' '}
        gleichzeitig laut Tagesplan
      </summary>
      {local.map((v) => (
        <p key={v.number}>
          {v.track} · {v.number}
        </p>
      ))}
    </details>
  );
}
function DistrictDuties({ ctx }: Props) {
  const s = ctx.state;
  const tracks = wagonTracks(s);
  return (
    <>
      {s.region?.district?.trains.map((t) => {
        const v = t.visit;
        if (
          !v ||
          t.arrived === undefined ||
          v.completed !== undefined ||
          s.transfers.trips.some((trip) => trip.locomotiveId === v.locomotiveId)
        )
          return null;
        return (
          <DistrictDuty key={v.locomotiveId} ctx={ctx} t={t} tracks={tracks} />
        );
      })}
    </>
  );
}
function DistrictDuty({
  ctx,
  t,
  tracks,
}: Props & { t: DistrictTrain; tracks: Tracks }) {
  const s = ctx.state,
    v = t.visit!;
  const c = s.consists.find((c) => c.vehicleIds.includes(v.locomotiveId))!;
  const tasks = depotTasks(s, t);
  const ready = !tasks.length && transferStaged(s, c);
  return (
    <p>
      <b>
        Dg {t.number} → Dg {returnNumber(s, t)}
      </b>{' '}
      · {t.engine} · {tracks.get(v.locomotiveId)?.join(' / ')} · zurück nach{' '}
      {t.calls[0].name} ·{' '}
      {ready ? (
        <button
          className="secondary"
          onClick={() => openTransfer(ctx, v.locomotiveId)}
        >
          Rückfahrt vorbereiten
        </button>
      ) : (
        tasks.join(' · ') || 'Zug auf einem Gütergleis bilden'
      )}
    </p>
  );
}
function Dispatch({ ctx }: Props) {
  const s = ctx.state,
    d = s.region?.dispatch;
  if (d) return d.visit ? <Visit ctx={ctx} /> : <Requests ctx={ctx} />;
  const r = operatingRegion(s);
  return (
    <>
      <p>
        Wähle die Ausfahrt passend zum Laufweg. Die Wagen für den ersten Halt
        gehören an den Zugschluss.
      </p>
      <GuardVans ctx={ctx} />
      <DistrictDuties ctx={ctx} />
      {s.transfers.trips.map((t) => (
        <p key={t.id}>
          <b>{trainLabel(t.train)}</b> ·{' '}
          {t.calls?.map((c) => r.places[c.station].name).join(' → ') ??
            r.places[t.neighbourId]?.name}{' '}
          ·{' '}
          {t.waitReason || s.consists.find((c) => c.id === t.consistId)?.status}
        </p>
      ))}
    </>
  );
}
function Table({ ctx }: Props) {
  const tracks = wagonTracks(ctx.state);
  return (
    <div className="depot-scroll">
      <table>
        <thead>
          <tr>
            <th>Bahnhof</th>
            <th>Abholbereit hier</th>
            <th>Noch zu laden</th>
            <th>Von dort</th>
            <th>Dg-Zulauf*</th>
            {isDistributor(ctx.state) && <th>Laufweg</th>}
          </tr>
        </thead>
        <tbody>
          {transferBook(ctx.state).map((row) => (
            <BookRow row={row} ctx={ctx} tracks={tracks} key={row.id} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function TransferBook({ ctx }: Props) {
  const r = operatingRegion(ctx.state);
  return (
    <section className="train-log transfer-book" aria-label="Übergabebuch">
      <h3>Disposition · {r.places[r.distribution.hub].name}</h3>
      <Dispatch ctx={ctx} />
      <Table ctx={ctx} />
      <p>
        * Voraussichtliche Wagen für die Weiterverteilung. Nach der Zugbildung
        gilt der Wagenzettel.
      </p>
    </section>
  );
}
