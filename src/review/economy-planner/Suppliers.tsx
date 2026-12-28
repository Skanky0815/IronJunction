import { commodityName } from '../../shared/commodity-name';
import { tonnes } from '../../ui/ledger/format';
import type { FlowResult, PortBalance } from './analysis';
import { portName } from './model';
import { evenShares, shareEvenly, suppliersOf } from './share';
import type { Planner } from './use-planner';

function Supplier({ planner, f }: { planner: Planner; f: FlowResult }) {
  const { stations } = planner.analysis.network;
  const station = stations.find((s) => s.id === f.from.station)?.name;
  const goods =
    f.flow.to.port === f.port.id ? '' : `${commodityName(f.commodity)}, `;
  return (
    <li>
      <button
        className="link"
        onClick={() => planner.select({ kind: 'site', id: f.from.id })}
      >
        {f.from.name}
      </button>{' '}
      ({goods}
      {station}): {f.route ? tonnes(f.assigned) : 'nicht erreichbar'}
    </li>
  );
}

export function Suppliers(props: { planner: Planner; balance: PortBalance }) {
  const { planner, balance } = props;
  const input = { site: balance.site.id, port: balance.port.id };
  const flows = suppliersOf(planner.analysis, input);
  if (!flows.length) return null;
  const uneven = evenShares(planner.analysis, input).some(
    (s) => Math.abs(s.amount - s.assigned) > 1e-3,
  );
  return (
    <div className="chain-request">
      <ul
        className="supplier-list"
        aria-label={`Lieferanten ${portName(balance.port)}`}
      >
        {flows.map((f) => (
          <Supplier key={f.flow.id} planner={planner} f={f} />
        ))}
      </ul>
      {flows.length > 1 && uneven && (
        <button
          aria-label={`${portName(balance.port)} gleichmäßig aufteilen`}
          onClick={() => planner.update((d) => shareEvenly(d, input))}
        >
          Gleichmäßig aufteilen
        </button>
      )}
    </div>
  );
}
