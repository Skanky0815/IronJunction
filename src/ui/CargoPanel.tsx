import { CargoSummaries } from './CargoSummaries';
import { quarryOrders } from '../simulation/quarry-loading';
import type { CargoOrder, Command, Consist, GameState } from '../shared/types';
import { cargoBusy, cargoReason, orderPositioned } from '../simulation/cargo';
import { loadingFacility } from '../simulation/station-loading';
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

const startable = (state: GameState, orders: CargoOrder[]) =>
  orders.filter(
    (o) =>
      !loadingFacility(o.site)?.requiresLocomotive && !cargoReason(state, o),
  );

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
  const eligible = startable(state, orders);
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
