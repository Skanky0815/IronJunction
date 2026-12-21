import type { CargoOrder, Consist, GameState } from '../shared/types';
import { cargoWaitReason } from '../simulation/cargo';
import { industry, siteIndustry } from '../simulation/industries';

const labels = {
  pending: 'Zustellen',
  working: 'Ladearbeiten',
  ready: 'Abholbereit',
  collected: 'Abgeholt',
};
type Props = {
  state: GameState;
  consist: Consist;
  orders: CargoOrder[];
  detailed: Set<string>;
};

function groups(orders: CargoOrder[], detailed: Set<string>) {
  const result = new Map<string, CargoOrder[]>();
  for (const o of orders) {
    const key = detailed.has(o.id)
      ? o.id
      : JSON.stringify([
          o.site,
          o.operation,
          o.commodity,
          o.from,
          o.to,
          o.phase,
        ]);
    const group = result.get(key) ?? [];
    group.push(o);
    result.set(key, group);
  }
  return [...result.entries()];
}

function Description({ o, state }: { o: CargoOrder; state: GameState }) {
  return (
    <span>
      {o.operation === 'load' ? 'Beladen' : 'Entladen'} · {o.commodity} ·{' '}
      {industry(o.from, state).name} → {industry(o.to, state).name}
    </span>
  );
}

export function CargoSummaries({ state, consist, orders, detailed }: Props) {
  return orderedGroups(consist, orders, detailed).map(([key, group]) => {
    const o = group[0];
    const expanded = detailed.has(o.id);
    const destination =
      o.phase === 'ready' || o.phase === 'collected'
        ? industry(o.to, state).name
        : siteIndustry(o.site, state).name;
    const count = new Set(group.map((order) => order.vehicleId)).size;
    return (
      <div className="cargo-summary" key={key}>
        <b>
          {expanded
            ? state.vehicles[o.vehicleId].number
            : `${count} Wagen für ${destination}`}
        </b>
        <Description state={state} o={o} />
        {!expanded && (
          <GroupVehicles state={state} consist={consist} orders={group} />
        )}
        {expanded && <CargoProgress state={state} o={o} />}
      </div>
    );
  });
}

const restLabel = (seconds: number) =>
  seconds >= 60
    ? `noch ${Math.ceil(seconds / 60)} min`
    : `noch ${Math.ceil(seconds)} s`;

function CargoProgress({ state, o }: { state: GameState; o: CargoOrder }) {
  const vehicle = state.vehicles[o.vehicleId];
  return (
    <>
      <small>
        {labels[o.phase]} · {vehicle.load.toFixed(1)} / {vehicle.capacity} t
        {o.phase === 'working'
          ? ` · ${cargoWaitReason(state, o) ?? restLabel(o.remaining)}`
          : ''}
      </small>
      <progress
        max={vehicle.capacity || 1}
        value={vehicle.load}
        aria-label={`Füllstand ${vehicle.number}`}
      />
    </>
  );
}

function orderedGroups(
  consist: Consist,
  orders: CargoOrder[],
  detailed: Set<string>,
) {
  const positions = new Map(consist.vehicleIds.map((id, i) => [id, i]));
  const ordered = [...orders].sort(
    (a, b) =>
      (positions.get(a.vehicleId) ?? Infinity) -
      (positions.get(b.vehicleId) ?? Infinity),
  );
  return groups(ordered, detailed);
}

function GroupVehicles({ state, consist, orders }: Omit<Props, 'detailed'>) {
  const ids = new Set(orders.map((o) => o.vehicleId));
  return (
    <small
      className="cargo-wagon-numbers"
      aria-label="Wagen in Verbandsreihenfolge"
    >
      {consist.vehicleIds.map(
        (id, i) =>
          ids.has(id) && (
            <span key={id}>
              {String(i + 1).padStart(2, '0')} ·{' '}
              {state.vehicles[id].number.replace(/^K\.P\.E\.V\.\s*/, '')}
            </span>
          ),
      )}
    </small>
  );
}
