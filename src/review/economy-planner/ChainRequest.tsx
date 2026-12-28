import { tonnes } from '../../ui/ledger/format';
import type { PortBalance } from './analysis';
import { portName, SPARE_PARTS } from './model';
import { chainShortages, requestMaximum, type Shortage } from './request';
import type { Planner } from './use-planner';

function reason({ site, port, missing, suppliers }: Shortage) {
  const lack = `für ${site.name} fehlen ${tonnes(missing)} ${portName(port)}/Tag`;
  const names = suppliers.map((s) => s.name).join(' und ');
  return names
    ? `${names}: Menge reicht nicht, ${lack}`
    : `Kein Lieferant zugeordnet oder erreichbar, ${lack}`;
}

export function ChainRequest(props: {
  planner: Planner;
  balance: PortBalance;
}) {
  const { planner, balance } = props;
  const { site, port } = balance;
  if (!port.amount) return null;
  const shortages = chainShortages(planner.analysis, site, port.id);
  const tone = port.id === SPARE_PARTS ? 'note' : 'is-problem';
  return (
    <div className="chain-request">
      <button
        disabled={!shortages.length}
        aria-label={`Maximalmenge ${portName(port)} anfordern`}
        onClick={() =>
          planner.update((d) => requestMaximum(d, site.id, port.id))
        }
      >
        {shortages.length ? 'Maximalmenge anfordern' : 'Maximalmenge gedeckt'}
      </button>
      {shortages.map((s) => (
        <p key={`${s.site.id}:${s.port.id}`} className={tone}>
          {reason(s)}
        </p>
      ))}
    </div>
  );
}
