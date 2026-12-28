import type { Planner } from './use-planner';
import type { Warning } from './warnings';

function Item({ planner, w }: { planner: Planner; w: Warning }) {
  const { site } = w;
  return (
    <li className={w.hint ? 'is-hint' : 'is-problem'} data-kind={w.kind}>
      {site ? (
        <button
          className="link"
          onClick={() => planner.select({ kind: 'site', id: site })}
        >
          {w.text}
        </button>
      ) : (
        w.text
      )}
    </li>
  );
}

export function WarningList({ planner }: { planner: Planner }) {
  if (!planner.warnings.length) return <p>Alle Mengen sind zugeordnet.</p>;
  return (
    <ul className="warning-list">
      {planner.warnings.map((w, i) => (
        <Item key={i} planner={planner} w={w} />
      ))}
    </ul>
  );
}
