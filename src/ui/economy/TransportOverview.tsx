import type { Command, GameState, TransportOrder } from '../../shared/types';
import { unassigned } from '../../simulation/economy-assign';
import { WagonAssignment } from './WagonAssignment';
import { finished, transportLabels } from '../../simulation/economy-transport';
import {
  route,
  tonnes,
  transportBlocker,
  transportReason,
  transportWagons,
} from './economy-view';

type Props = { state: GameState; command: (c: Command) => void };

function TransportProgress({ t }: { t: TransportOrder }) {
  return (
    <>
      <small>
        offen {tonnes(unassigned(t))} · zugewiesen {tonnes(t.assigned)} ·
        verladen {tonnes(t.loaded)} · geliefert {tonnes(t.delivered)}
      </small>
      <progress
        max={t.amount || 1}
        value={t.delivered}
        aria-label={`Lieferung ${t.id}`}
      />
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
          {t.id} · {tonnes(t.amount)} {t.commodity}
        </b>
        <span className="transport-status">{transportLabels[t.status]}</span>
      </header>
      <span>{route(t)}</span>
      <TransportProgress t={t} />
      {wagons.length > 0 && <small>Wagen: {wagons.join(', ')}</small>}
      {!finished(t) && <small>{transportReason(state, t)}</small>}
      {blocker && <p className="transport-blocker">{blocker}</p>}
      <WagonAssignment {...{ state, command, t }} />
      <CancelButton t={t} command={command} />
    </article>
  );
}

export function TransportOverview({ state, command }: Props) {
  const all = state.economy.transports;
  const active = all.filter((t) => !finished(t) && !t.cancelled);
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
        OFFEN<span>{active.length}</span>
      </div>
      {active.map((t) => (
        <TransportCard key={t.id} state={state} command={command} t={t} />
      ))}
      <div className="section-title">
        ABGESCHLOSSEN UND ABGEBROCHEN<span>{closed.length}</span>
      </div>
      {closed.map((t) => (
        <TransportCard key={t.id} state={state} command={command} t={t} />
      ))}
    </div>
  );
}
