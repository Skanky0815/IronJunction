import { CargoAmount } from './CargoAmount';
import { commodityName } from '../../shared/commodity-name';
import type { Command, GameState, TransportOrder } from '../../shared/types';
import { unassigned } from '../../simulation/economy-assign';
import { WagonAssignment } from './WagonAssignment';
import { industry } from '../../simulation/industries';
import { finished, transportLabels } from '../../simulation/economy-transport';
import {
  route,
  tonnes,
  transportBlocker,
  transportReason,
  transportWagons,
} from './economy-view';

type Props = { state: GameState; command: (c: Command) => void };

type Quantities = Pick<
  TransportOrder,
  'amount' | 'assigned' | 'loaded' | 'delivered'
> & { open: number };

function TransportProgress({
  totals,
  label,
}: {
  totals: Quantities;
  label: string;
}) {
  const { amount, assigned, loaded, delivered, open } = totals;
  return (
    <>
      <small>
        offen {tonnes(open)} · zugewiesen {tonnes(assigned)} · verladen{' '}
        {tonnes(loaded)} · geliefert {tonnes(delivered)}
      </small>
      <progress max={amount || 1} value={delivered} aria-label={label} />
    </>
  );
}

function CancelButton({
  t,
  command,
}: {
  t: TransportOrder;
  command: Props['command'];
}) {
  if (t.cancelled || finished(t)) return null;
  return (
    <button
      className="secondary compact"
      onClick={() => command({ type: 'cancelTransport', transportId: t.id })}
    >
      Auftrag abbrechen
    </button>
  );
}

function TransportCard({ state, command, t }: Props & { t: TransportOrder }) {
  const wagons = transportWagons(state, t).map(
    (o) => state.vehicles[o.vehicleId].number,
  );
  const blocker = transportBlocker(state, t);
  return (
    <article
      className="transport-card"
      data-status={t.status}
      data-transport={t.id}
    >
      <header>
        <b>
          {t.id} · <CargoAmount order={t} />
        </b>
        <span className="transport-status">{transportLabels[t.status]}</span>
      </header>
      <span>{route(t, state)}</span>
      <TransportProgress
        totals={{ ...t, open: unassigned(t) }}
        label={`Lieferung ${t.id}`}
      />
      {wagons.length > 0 && <small>Wagen: {wagons.join(', ')}</small>}
      {!finished(t) && <small>{transportReason(state, t)}</small>}
      {blocker && <p className="transport-blocker">{blocker}</p>}
      <WagonAssignment {...{ state, command, t }} />
      <CancelButton t={t} command={command} />
    </article>
  );
}

function openGroups(transports: TransportOrder[]) {
  const groups = new Map<string, TransportOrder[]>();
  for (const t of transports) {
    if (t.cancelled || finished(t)) continue;
    const key = `${t.to}:${t.commodity}`;
    const group = groups.get(key);
    if (group) group.push(t);
    else groups.set(key, [t]);
  }
  return groups;
}

function totalQuantities(transports: TransportOrder[]) {
  return transports.reduce<Quantities>(
    (totals, t) => ({
      amount: totals.amount + t.amount,
      open: totals.open + unassigned(t),
      assigned: totals.assigned + t.assigned,
      loaded: totals.loaded + t.loaded,
      delivered: totals.delivered + t.delivered,
    }),
    { amount: 0, open: 0, assigned: 0, loaded: 0, delivered: 0 },
  );
}

function TransportGroup({
  orders,
  ...props
}: Props & { orders: TransportOrder[] }) {
  const first = orders[0];
  if (orders.length === 1) return <TransportCard {...props} t={first} />;
  const totals = totalQuantities(orders);
  const order = { commodity: first.commodity, amount: totals.amount };
  const destination = industry(first.to, props.state).name;
  return (
    <article className="transport-card">
      <header>
        <b>
          <CargoAmount order={order} /> → {destination}
        </b>
      </header>
      <TransportProgress
        totals={totals}
        label={`Lieferung ${commodityName(first.commodity)} nach ${destination}`}
      />
      <details className="transport-suborders">
        <summary>{orders.length} Teilaufträge</summary>
        {orders.map((t) => (
          <TransportCard key={t.id} {...props} t={t} />
        ))}
      </details>
    </article>
  );
}

export function TransportOverview(props: Props) {
  const all = props.state.economy.transports;
  const active = openGroups(all);
  const closed = all
    .filter((t) => finished(t) || t.cancelled)
    .slice(-10)
    .reverse();
  return (
    <div className="panel-content transport-overview">
      <p className="panel-description">
        Betriebe melden Bedarfe aus ihren Lagerbeständen. Daraus entstehen
        Transporte. Unter „Wagen zuweisen“ teilst du lokale Leerwagen zu.
      </p>
      <div className="section-title">
        OFFEN<span>{active.size}</span>
      </div>
      {[...active].map(([key, orders]) => (
        <TransportGroup key={key} orders={orders} {...props} />
      ))}
      <div className="section-title">
        ABGESCHLOSSEN UND ABGEBROCHEN<span>{closed.length}</span>
      </div>
      {closed.map((t) => (
        <TransportCard key={t.id} t={t} {...props} />
      ))}
    </div>
  );
}
