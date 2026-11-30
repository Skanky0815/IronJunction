import type { Command, Consist, GameState } from '../shared/types';
import { cargoBusy, cargoReason } from '../simulation/cargo';
import { vehiclePoses } from '../simulation/track';
import type { MapControls } from '../rendering/WorldView';

const labels = {
  pending: 'Zustellen',
  working: 'Ladearbeiten',
  ready: 'Abholbereit',
  collected: 'Abgeholt',
};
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
  const eligible = orders.filter((o) => !cargoReason(state, o));
  return (
    <section className="cargo-details" aria-label="Wagenaufträge im Verband">
      <div className="section-title">
        WAGENAUFTRÄGE<span>{orders.length}</span>
      </div>
      {orders.map((o) => (
        <div className="cargo-summary" key={o.id}>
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
      ))}
      <button
        className="primary full"
        disabled={!eligible.length || cargoBusy(state, consist)}
        onClick={() => command({ type: 'cargo', consistId: consist.id })}
      >
        Ladearbeiten starten
      </button>
      {!eligible.length && !cargoBusy(state, consist) && (
        <p className="subtle">
          {orders.every((o) => ['ready', 'collected'].includes(o.phase))
            ? 'Aufträge erledigt. Wagen zur Übergabe bringen.'
            : orders
                .filter((o) => o.phase === 'pending')
                .map((o) => cargoReason(state, o))
                .find(Boolean)}
        </p>
      )}
    </section>
  );
}
export function CargoPanel({
  state,
  command,
  controls,
  selectVehicle,
}: {
  state: GameState;
  command: (c: Command) => void;
  controls: { current: MapControls | null };
  selectVehicle: (id: string) => void;
}) {
  return (
    <div className="panel-content cargo-panel">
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
      {state.consists
        .filter(
          (c) =>
            !c.offstage &&
            c.vehicleIds.some((id) =>
              state.orders.some((o) => o.vehicleId === id),
            ),
        )
        .map((c) => (
          <div className="cargo-consist" key={c.id}>
            <h3>Verband {c.id}</h3>
            <CargoDetails state={state} consist={c} command={command} />
            <div className="action-grid">
              <button
                className="secondary"
                onClick={() => {
                  const pose = vehiclePoses(state).find(
                    (p) => p.id === c.vehicleIds[0],
                  )!;
                  controls.current?.focus(pose);
                }}
              >
                Verband zeigen
              </button>
              <button
                className="secondary"
                onClick={() =>
                  selectVehicle(
                    c.vehicleIds.find(
                      (id) => state.vehicles[id].kind === 'locomotive',
                    ) ?? c.vehicleIds[0],
                  )
                }
              >
                Verband auswählen
              </button>
            </div>
          </div>
        ))}
    </div>
  );
}
