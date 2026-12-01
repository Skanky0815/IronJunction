import type { CargoOrder, Command, Consist, GameState } from '../shared/types';
import { cargoBusy, cargoReason } from '../simulation/cargo';
import { vehiclePoses } from '../simulation/track';
import type { MapControls } from '../rendering/WorldView';

const labels = {
  pending: 'Zustellen',
  working: 'Ladearbeiten',
  ready: 'Abholbereit',
  collected: 'Abgeholt',
};

function CargoSummary({ state, o }: { state: GameState; o: CargoOrder }) {
  return (
    <div className="cargo-summary">
      <b>{state.vehicles[o.vehicleId].number}</b>
      <span>
        {o.operation === 'load' ? 'Beladen' : 'Entladen'} · {o.commodity} ·{' '}
        {o.site === 'mine' ? 'Schotterwerk' : 'Sägewerk'}
      </span>
      <small>
        {labels[o.phase]} · {state.vehicles[o.vehicleId].load.toFixed(1)} /{' '}
        {o.amount} t
        {o.phase === 'working' ? ` · ${Math.ceil(o.remaining)} s` : ''}
      </small>
      <progress
        max={o.duration}
        value={o.duration - o.remaining}
        aria-label={`Auftrag ${o.vehicleId}`}
      />
    </div>
  );
}

function cargoHint(state: GameState, orders: CargoOrder[]) {
  return orders.every((o) => ['ready', 'collected'].includes(o.phase))
    ? 'Aufträge erledigt. Wagen zur Übergabe bringen.'
    : orders
        .filter((o) => o.phase === 'pending')
        .map((o) => cargoReason(state, o))
        .find(Boolean);
}

export function CargoDetails({
  state,
  consist,
  command,
}: {
  state: GameState;
  consist: Consist;
  command: (c: Command) => void;
}) {
  const orders = state.orders.filter((o) =>
    consist.vehicleIds.includes(o.vehicleId),
  );
  if (!orders.length) return null;
  return (
    <section className="cargo-details" aria-label="Wagenaufträge im Verband">
      <div className="section-title">
        WAGENAUFTRÄGE<span>{orders.length}</span>
      </div>
      {orders.map((o) => (
        <CargoSummary key={o.id} state={state} o={o} />
      ))}
      <CargoActions {...{ state, consist, command, orders }} />
    </section>
  );
}

function CargoActions({
  state,
  consist,
  command,
  orders,
}: {
  state: GameState;
  consist: Consist;
  command: (c: Command) => void;
  orders: CargoOrder[];
}) {
  const eligible = orders.filter((o) => !cargoReason(state, o));
  const busy = cargoBusy(state, consist);
  return (
    <>
      <button
        className="primary full"
        disabled={!eligible.length || busy}
        onClick={() => command({ type: 'cargo', consistId: consist.id })}
      >
        Ladearbeiten starten
      </button>
      {!eligible.length && !busy && (
        <p className="subtle">{cargoHint(state, orders)}</p>
      )}
    </>
  );
}

type CargoPanelProps = {
  state: GameState;
  command: (c: Command) => void;
  controls: { current: MapControls | null };
  selectVehicle: (id: string) => void;
};

function CargoConsistActions({
  state,
  c,
  controls,
  selectVehicle,
}: Omit<CargoPanelProps, 'command'> & { c: Consist }) {
  const focus = () => {
    const pose = vehiclePoses(state).find((p) => p.id === c.vehicleIds[0])!;
    controls.current?.focus(pose);
  };
  const select = () =>
    selectVehicle(
      c.vehicleIds.find((id) => state.vehicles[id].kind === 'locomotive') ??
        c.vehicleIds[0],
    );
  return (
    <div className="action-grid">
      <button className="secondary" onClick={focus}>
        Verband zeigen
      </button>
      <button className="secondary" onClick={select}>
        Verband auswählen
      </button>
    </div>
  );
}

function CargoIntro() {
  return (
    <>
      <span className="type-pill">EINZELWAGENVERKEHR</span>
      <h2>Wagenaufträge</h2>
      <p className="panel-description">
        Offene Wagen holen Schotter. Gedeckte Wagen bringen Stückgut zum
        Sägewerk oder holen Holz ab. Stelle die Wagen vollständig in der
        markierten Ladezone ab und löse die Fahrstraße auf. Die T3 darf
        angekuppelt bleiben.
      </p>
      <p className="subtle">
        Beladen: 90 s Schotter / 120 s Holz. Entladen: 60 s Stückgut. Zeiten
        laufen in Betriebszeit. Das Ladungsgewicht zählt zur Verbandsmasse.
      </p>
    </>
  );
}

export function CargoPanel(props: CargoPanelProps) {
  const { state, command } = props;
  const consists = state.consists.filter(
    (c) =>
      !c.offstage &&
      c.vehicleIds.some((id) => state.orders.some((o) => o.vehicleId === id)),
  );
  return (
    <div className="panel-content cargo-panel">
      <CargoIntro />
      {consists.map((c) => (
        <div className="cargo-consist" key={c.id}>
          <h3>Verband {c.id}</h3>
          <CargoDetails state={state} consist={c} command={command} />
          <CargoConsistActions {...props} c={c} />
        </div>
      ))}
    </div>
  );
}
