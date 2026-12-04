import { quarryOrders } from '../simulation/quarry-loading';
import type { CargoOrder, Command, Consist, GameState } from '../shared/types';
import { cargoBusy, cargoReason, cargoWaitReason } from '../simulation/cargo';
import { industry } from '../simulation/industries';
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
        {industry(o.from).name} → {industry(o.to).name}
      </span>
      <small>
        {labels[o.phase]} · {state.vehicles[o.vehicleId].load.toFixed(1)} /{' '}
        {o.amount} t
        {o.phase === 'working'
          ? ` · ${cargoWaitReason(state, o) ?? `${Math.ceil(o.remaining)} s`}`
          : ''}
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
  onSelect,
}: {
  state: GameState;
  consist: Consist;
  command: (c: Command) => void;
  onSelect?: () => void;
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
      <CargoActions {...{ state, consist, command, orders, onSelect }} />
    </section>
  );
}

function CargoButtons({
  disabled,
  start,
  onSelect,
}: {
  disabled: boolean;
  start: () => void;
  onSelect?: () => void;
}) {
  return (
    <div className="cargo-buttons">
      <button className="primary" disabled={disabled} onClick={start}>
        Ladearbeiten starten
      </button>
      {onSelect && (
        <button className="secondary" onClick={onSelect}>
          Auswählen
        </button>
      )}
    </div>
  );
}

type CargoActionProps = {
  state: GameState;
  consist: Consist;
  command: (c: Command) => void;
  orders: CargoOrder[];
  onSelect?: () => void;
};
function CargoActions({
  state,
  consist,
  command,
  orders,
  onSelect,
}: CargoActionProps) {
  const eligible = orders.filter((o) => !cargoReason(state, o));
  const busy = cargoBusy(state, consist) || !!consist.quarry;
  const quarry =
    quarryOrders(state, consist).length > 0 &&
    consist.vehicleIds.some((id) => state.vehicles[id].kind === 'locomotive') &&
    consist.speed === 0 &&
    consist.target === null &&
    !state.reservations.some((r) => r.consistId === consist.id);
  return (
    <>
      <CargoButtons
        disabled={(!eligible.length && !quarry) || busy}
        start={() => command({ type: 'cargo', consistId: consist.id })}
        onSelect={onSelect}
      />
      {!eligible.length && !quarry && !busy && (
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

function selectConsist(props: CargoPanelProps, c: Consist) {
  const { state, controls, selectVehicle } = props;
  const pose = vehiclePoses(state).find((p) => p.id === c.vehicleIds[0]);
  selectVehicle(
    c.vehicleIds.find((id) => state.vehicles[id].kind === 'locomotive') ??
      c.vehicleIds[0],
  );
  if (pose) controls.current?.focus(pose, 2);
}

function CargoIntro() {
  return (
    <p className="panel-description">
      Stelle die Wagen vollständig in die Ladezone und löse die Fahrstraße auf.
      Be- und Entladen läuft nur in den Verladezeiten des Betriebs.
    </p>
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
          <CargoDetails
            state={state}
            consist={c}
            command={command}
            onSelect={() => selectConsist(props, c)}
          />
        </div>
      ))}
    </div>
  );
}
