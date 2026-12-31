import { boardCraneOrder } from '../simulation/point-loading';
import { CargoSummaries } from './CargoSummaries';
import { quarryOrders } from '../simulation/quarry-loading';
import type { CargoOrder, Command, Consist, GameState } from '../shared/types';
import { LoadingControls } from './LoadingControls';
import {
  cargoBusy,
  cargoReason,
  cargoWaitReason,
  orderPositioned,
} from '../simulation/cargo';
import {
  parkedForCargo,
  PARKED_CARGO_DELAY,
  waitingForGang,
} from '../simulation/parked-cargo';
import { WAITING_FOR_GANG } from '../simulation/unload-gangs';
import { vehiclePoses } from '../simulation/track';
import type { MapControls } from '../rendering/WorldView';

function cargoHint(state: GameState, orders: CargoOrder[]) {
  return orders.every((o) => ['ready', 'collected'].includes(o.phase))
    ? 'Aufträge erledigt. Wagen zur Übergabe bringen.'
    : orders
        .filter((o) => o.phase === 'pending')
        .map((o) => cargoReason(state, o))
        .find(Boolean);
}

type CargoDetailsProps = {
  state: GameState;
  consist: Consist;
  command: (c: Command) => void;
  onSelect?: () => void;
  compactAway?: boolean;
};

function detailedOrders(
  state: GameState,
  orders: CargoOrder[],
  compactAway?: boolean,
) {
  if (!compactAway) return new Set(orders.map((o) => o.id));
  return new Set(
    orders
      .filter((o) => o.phase === 'working' || orderPositioned(state, o))
      .map((o) => o.id),
  );
}

export function CargoDetails(props: CargoDetailsProps) {
  const { state, consist, compactAway } = props;
  const orders = state.orders.filter((o) =>
    consist.vehicleIds.includes(o.vehicleId),
  );
  if (!orders.length) return null;
  const detailed = detailedOrders(state, orders, compactAway);
  return (
    <section className="cargo-details" aria-label="Wagenaufträge im Verband">
      <div className="section-title">
        WAGENAUFTRÄGE<span>{orders.length}</span>
      </div>
      <CargoSummaries
        state={state}
        consist={consist}
        orders={orders}
        detailed={detailed}
        compact={compactAway}
      />
      {(detailed.size > 0 || !!consist.quarry) && (
        <CargoActions
          {...props}
          orders={orders.filter((o) => detailed.has(o.id))}
        />
      )}
    </section>
  );
}

function CargoButtons({
  quarry,
  disabled,
  start,
  onSelect,
}: {
  quarry: boolean;
  disabled: boolean;
  start: () => void;
  onSelect?: () => void;
}) {
  if (!quarry && !onSelect) return null;
  return (
    <div className="cargo-buttons">
      {quarry && (
        <button className="primary" disabled={disabled} onClick={start}>
          Ladearbeiten starten
        </button>
      )}
      {onSelect && (
        <button className="secondary" onClick={onSelect}>
          Auswählen
        </button>
      )}
    </div>
  );
}

function parkedHint(state: GameState, orders: CargoOrder[]) {
  const parked = orders.find(
    (o) => o.phase === 'pending' && parkedForCargo(state, o),
  );
  if (!parked) return null;
  const waiting = orders
    .filter((o) => o.parkedAt !== undefined)
    .map((o) => cargoWaitReason(state, o))
    .find(Boolean);
  if (waiting) return waiting;
  if (orders.some((o) => waitingForGang(state, o)))
    return `${WAITING_FOR_GANG}: Alle Kolonnen am Anschluss sind beschäftigt.`;
  const left =
    (parked.parkedAt ?? state.time) + PARKED_CARGO_DELAY - state.time;
  const minutes = Math.max(1, Math.ceil(left / 60));
  return `Abgestellt: Die Arbeit beginnt in etwa ${minutes} min von selbst.`;
}

function waitHint(state: GameState, orders: CargoOrder[]) {
  if (orders.some((o) => o.phase === 'working')) return null;
  if (orders.some((o) => o.phase === 'pending' && boardCraneOrder(state, o)))
    return 'Lok angekuppelt lassen und als Rangierfahrt die Ladearbeiten am Holzkran starten.';
  return parkedHint(state, orders) ?? cargoHint(state, orders) ?? PARK_HINT;
}

const PARK_HINT =
  'Wagen in der Ladezone abstellen und die Lok abkuppeln; die Arbeit beginnt nach fünf Minuten von selbst.';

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
  const busy = cargoBusy(state, consist) || !!consist.quarry;
  const quarry =
    quarryOrders(state, consist).length > 0 &&
    consist.vehicleIds.some((id) => state.vehicles[id].kind === 'locomotive') &&
    consist.speed === 0 &&
    consist.target === null &&
    !state.reservations.some((r) => r.consistId === consist.id);
  const hint = quarry || busy ? null : waitHint(state, orders);
  return (
    <>
      <CargoButtons
        quarry={quarry}
        disabled={busy}
        start={() => command({ type: 'cargo', consistId: consist.id })}
        onSelect={onSelect}
      />
      <LoadingControls state={state} orders={orders} command={command} />
      {hint && <p className="subtle">{hint}</p>}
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
