import { releaseLine, removeLine, setLine } from './draft';
import { InsertStop } from './InsertStop';
import { FlowList } from './FlowList';
import type { Line, LineKind } from './model';
import { LINE_NAMES } from './names';
import { SectionSummary } from './TrafficTable';
import type { Planner } from './use-planner';

function Settings({ planner, line }: { planner: Planner; line: Line }) {
  return (
    <>
      <label>
        Einstufung
        <select
          value={line.kind}
          onChange={(e) => {
            const kind = e.target.value as LineKind;
            planner.update((d) => setLine(d, line.id, { kind }));
          }}
        >
          <option value="main">{LINE_NAMES.main}</option>
          <option value="branch">{LINE_NAMES.branch}</option>
        </select>
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={line.closed}
          onChange={(e) => {
            const closed = e.target.checked;
            planner.update((d) => setLine(d, line.id, { closed }));
          }}
        />
        Für Güterverkehr im Entwurf sperren
      </label>
    </>
  );
}

function Facts({ line }: { line: Line }) {
  return (
    <p>
      {line.meters / 1000} km{line.planned && ' · geplant'}
      {line.incomplete && ' · Portal an einem Ende fehlt, daher kein Verkehr'}
      {!line.freight && ' · nur Personenverkehr'}
    </p>
  );
}

function Release({ planner, line }: { planner: Planner; line: Line }) {
  if (line.incomplete && !line.planned) return null;
  const change = line.planned ? removeLine : releaseLine;
  return (
    <button
      onClick={() => {
        planner.update((d) => change(d, line.id));
        planner.select(null);
      }}
    >
      Strecke lösen, Portale freigeben
    </button>
  );
}

export function LinePanel({ planner, id }: { planner: Planner; id: string }) {
  const section = planner.sections.find((s) => s.line.id === id);
  if (!section) return null;
  const { line } = section;
  return (
    <>
      <SectionSummary planner={planner} section={section} />
      <Facts line={line} />
      <Settings planner={planner} line={line} />
      {line.planned && <InsertStop planner={planner} id={id} />}
      <h3>Warenläufe</h3>
      <FlowList
        planner={planner}
        flows={planner.analysis.flows.filter((f) =>
          f.route?.some((s) => s.line === id),
        )}
      />
      <Release planner={planner} line={line} />
    </>
  );
}
