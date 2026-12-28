import { tonnes } from '../../ui/ledger/format';
import { railwayCodes, railways, supplierIds } from '../../shared/railways';
import { BASE_STATIONS } from './base-network';
import { removeStation, setAdministration } from './draft';
import { FlowList } from './FlowList';
import type { StationNode } from './model';
import type { StationLoad } from './traffic';
import { STATION_NAMES } from './names';
import { StationLines } from './StationLines';
import type { Planner } from './use-planner';

function remove(planner: Planner, { id, name }: StationNode) {
  const used = planner.draft.sites.some((s) => s.station === id);
  if (used && !window.confirm(`„${name}“ mit allen Betrieben entfernen?`))
    return;
  planner.update((d) => removeStation(d, id));
  planner.select(null);
}

function Administration(props: { planner: Planner; station: StationNode }) {
  const { planner, station } = props;
  const preset = BASE_STATIONS.find((s) => s.id === station.id)?.administration;
  return (
    <label>
      Bahnverwaltung
      <select
        value={station.administration ?? ''}
        onChange={(e) => {
          const railway = supplierIds.find((r) => r === e.target.value) ?? null;
          planner.update((d) => setAdministration(d, station.id, railway));
        }}
      >
        {!preset && <option value="">nicht zugewiesen</option>}
        {supplierIds.map((r) => (
          <option key={r} value={r}>
            {railways[r]} · {railwayCodes[r]}
          </option>
        ))}
      </select>
    </label>
  );
}

function Totals({ load }: { load: StationLoad }) {
  return (
    <dl>
      <dt>Eingang</dt>
      <dd>
        {tonnes(load.incoming)}/Tag, ≈ {load.wagonsIn} Wagen
      </dd>
      <dt>Ausgang</dt>
      <dd>
        {tonnes(load.outgoing)}/Tag, ≈ {load.wagonsOut} Wagen
      </dd>
      <dt>Örtlich</dt>
      <dd>{tonnes(load.local)}/Tag</dd>
    </dl>
  );
}

export function StationPanel(props: { planner: Planner; id: string }) {
  const { planner, id } = props;
  const load = planner.stations.find((s) => s.station.id === id);
  if (!load) return null;
  const { station } = load;
  const hub = planner.draft.regions?.some((r) => r.hub === id);
  return (
    <>
      <h2>{station.name}</h2>
      <p>Station {STATION_NAMES[station.kind]}</p>
      <Administration planner={planner} station={station} />
      <Totals load={load} />
      <StationLines key={id} planner={planner} id={id} />
      <h3>Warenläufe</h3>
      <FlowList
        planner={planner}
        flows={planner.analysis.flows.filter((f) =>
          [f.from.station, f.to.station].includes(id),
        )}
      />
      {station.kind === 'planned' && !hub && (
        <button onClick={() => remove(planner, station)}>
          Station entfernen
        </button>
      )}
    </>
  );
}
