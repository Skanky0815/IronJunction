import { useEditor } from './editor-context';
import type { PersonnelRole } from '../../rendering/personnel-poses';

const ROLE_LABELS: Record<PersonnelRole, string> = {
  shunter: 'Rangierer · auf Tritt',
  brakeman: 'Bremser',
  driver: 'Stehend',
  fireman: 'Heizer',
  soldier: 'Soldat',
};

function FigureChoice({ anchor }: { anchor: string }) {
  const { asset, state, dispatch } = useEditor();
  const roles = asset.figures[anchor];
  if (!roles?.length) return null;
  return (
    <label className="field">
      Figur am Anker
      <select
        value={state.figures[anchor] ?? ''}
        onChange={(e) =>
          dispatch({
            type: 'figure',
            anchor,
            role: (e.target.value || null) as PersonnelRole | null,
          })
        }
      >
        <option value="">Keine</option>
        {roles.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AnchorPanel() {
  const { derived, state, dispatch } = useEditor();
  const ids = Object.keys(derived.anchors.positions);
  if (!ids.length) return <p className="hint">Keine Anker für dieses Asset.</p>;
  return (
    <div className="anchor-panel">
      <ul>
        {ids.map((id) => (
          <li key={id}>
            <button
              type="button"
              className="part-row"
              aria-pressed={state.anchor === id}
              onClick={() => dispatch({ type: 'anchor', id })}
            >
              <span>{id}</span>
              {state.draft?.anchors[id] && <em>verschoben</em>}
            </button>
          </li>
        ))}
      </ul>
      {state.anchor && <FigureChoice anchor={state.anchor} />}
    </div>
  );
}
