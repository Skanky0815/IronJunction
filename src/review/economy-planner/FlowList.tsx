import { commodityName } from '../../shared/commodity-name';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import { AmountInput } from './AmountInput';
import type { FlowResult } from './analysis';
import { removeFlow, updateFlow } from './draft';
import { pieces, wagonPace } from './goods';
import { portName, rounded, type Step } from './model';
import type { Planner } from './use-planner';

function stationName(planner: Planner, id: string) {
  return planner.analysis.network.stations.find((s) => s.id === id)?.name ?? id;
}

function routeName(planner: Planner, steps: Step[]) {
  const { lines } = planner.analysis.network;
  const meters = steps.reduce(
    (sum, s) => sum + lines.find((l) => l.id === s.line)!.meters,
    0,
  );
  const stops = [steps[0].from, ...steps.map((s) => s.to)];
  const names = stops.map((id) => stationName(planner, id)).join(' – ');
  return `${names} (${rounded(meters / 1000)} km)`;
}

const routeKey = (steps: Step[]) => steps.map((s) => s.line).join('|');

function RouteChoice({ planner, f }: { planner: Planner; f: FlowResult }) {
  if (f.local) return <p>Örtlicher Transport, kein Streckenwagenlauf</p>;
  if (!f.route) return <p className="is-problem">Nicht erreichbar</p>;
  return (
    <label>
      Weg
      <select
        value={routeKey(f.route)}
        onChange={(e) => {
          const route = e.target.value.split('|');
          planner.update((d) => updateFlow(d, f.flow.id, { route }));
        }}
      >
        {f.routes.map((r) => (
          <option key={routeKey(r)} value={routeKey(r)}>
            {routeName(planner, r)}
          </option>
        ))}
      </select>
    </label>
  );
}

function decimal(value: number) {
  return value.toLocaleString('de-DE', { maximumFractionDigits: 1 });
}

function Estimate({ f }: { f: FlowResult }) {
  if (f.local) return null;
  if (!f.wagon) return <p className="is-problem">Keine passende Wagenbauart</p>;
  return (
    <p>
      {f.assigned > 0 ? wagonPace(f.assigned, f.wagon.payload) : 'Kein Wagen'}{' '}
      beladen (Ø {decimal(f.average)} am Tag, je {tonnes(f.wagon.payload)} im{' '}
      {f.wagon.name}), ebenso viele leer zurück
      {f.backhaul.length > 0 &&
        `, mögliche Rückfracht: ${f.backhaul.map(commodityName).join(', ')}`}
    </p>
  );
}

function assignable(planner: Planner, f: FlowResult) {
  const open = planner.analysis.ports.filter((p) =>
    p.direction === 'outputs'
      ? p.site === f.from && p.port.id === f.port.id
      : p.site === f.to && p.port.id === f.flow.to.port,
  );
  return rounded(f.assigned + Math.min(...open.map((p) => p.open)));
}

function Amount({ planner, f }: { planner: Planner; f: FlowResult }) {
  const set = (amount: number) =>
    planner.update((d) => updateFlow(d, f.flow.id, { amount }));
  const most = assignable(planner, f);
  const count = pieces(f.commodity, f.assigned);
  return (
    <div className="amount-row">
      <AmountInput
        label={`Menge ${portName(f.port)} nach ${f.to.name}`}
        value={f.flow.amount}
        onChange={set}
      />
      t/Tag
      {most > 0 && most !== f.flow.amount && f.route && (
        <button onClick={() => set(most)}>{tonnes(most)} möglich</button>
      )}
      {f.assigned < f.flow.amount && (
        <strong className="is-problem">zugeteilt {tonnes(f.assigned)}</strong>
      )}
      {count && <small>{count}</small>}
    </div>
  );
}

function Ends({ planner, f }: { planner: Planner; f: FlowResult }) {
  const end = (site: FlowResult['from']) => (
    <button
      className="link"
      onClick={() => planner.select({ kind: 'site', id: site.id })}
    >
      {site.name} ({stationName(planner, site.station)})
    </button>
  );
  return (
    <p>
      {end(f.from)} → {end(f.to)}
    </p>
  );
}

function FlowItem({ planner, f }: { planner: Planner; f: FlowResult }) {
  return (
    <li data-testid="flow">
      <h3>
        <CommodityIcon id={f.commodity} size={18} preview />
        {portName(f.port)}
        {f.flow.to.port !== f.port.id && <small>für {f.flow.to.port}</small>}
        {!f.existing && <small>geplant</small>}
        <button
          aria-label={`Warenlauf ${portName(f.port)} nach ${f.to.name} entfernen`}
          onClick={() => planner.update((d) => removeFlow(d, f.flow.id))}
        >
          Entfernen
        </button>
      </h3>
      <Ends planner={planner} f={f} />
      <Amount planner={planner} f={f} />
      <RouteChoice planner={planner} f={f} />
      <Estimate f={f} />
    </li>
  );
}

export function FlowList(props: { planner: Planner; flows: FlowResult[] }) {
  const { planner, flows } = props;
  const { filter } = planner;
  const shown = flows.filter(
    (f) => !filter.length || filter.includes(f.commodity),
  );
  if (!shown.length) return <p>Keine Warenläufe.</p>;
  return (
    <>
      <p className="note">
        Reicht eine Menge nicht für alle, hat der ältere Warenlauf Vorrang.
      </p>
      <ul className="flow-list">
        {shown.map((f) => (
          <FlowItem key={f.flow.id} planner={planner} f={f} />
        ))}
      </ul>
    </>
  );
}
