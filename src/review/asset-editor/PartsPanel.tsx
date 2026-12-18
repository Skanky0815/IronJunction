import { Lock, PencilRuler } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useEditor } from './editor-context';
import { targetOf } from './editor-edit';
import { AddPartMenu } from './AddPartMenu';

function usePartIds() {
  const { derived } = useEditor();
  return useMemo(
    () => [
      ...new Set(derived.parts.filter((p) => p.shapes.length).map((p) => p.id)),
    ],
    [derived.parts],
  );
}

function PartRow({ id, editable }: { id: string; editable: boolean }) {
  const { asset, state, dispatch, derived } = useEditor();
  const label = id.startsWith(asset.partPrefix)
    ? id.slice(asset.partPrefix.length)
    : id;
  const changed = derived.edited.has(id);
  return (
    <li>
      <button
        type="button"
        className="part-row"
        aria-pressed={state.selected === id}
        data-locked={!editable}
        onClick={() => dispatch({ type: 'select', id })}
      >
        {editable ? (
          <PencilRuler size={13} aria-hidden="true" />
        ) : (
          <Lock size={13} aria-label="gesperrt" />
        )}
        <span>{label}</span>
        {changed && <em>geändert</em>}
      </button>
    </li>
  );
}

function LockedParts({ ids }: { ids: string[] }) {
  const [filter, setFilter] = useState('');
  const shown = ids.filter((id) => id.includes(filter));
  return (
    <>
      <h3>Gesperrt ({ids.length})</h3>
      <input
        type="search"
        placeholder="Bauteil filtern"
        aria-label="Gesperrte Bauteile filtern"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <ul className="locked-list">
        {shown.map((id) => (
          <PartRow key={id} id={id} editable={false} />
        ))}
      </ul>
    </>
  );
}

export function PartsPanel() {
  const { asset } = useEditor();
  const ids = usePartIds();
  const editable = ids.filter((id) => targetOf(asset, id));
  return (
    <div className="parts-panel">
      <h3>Freigegeben</h3>
      {editable.length ? (
        <ul>
          {editable.map((id) => (
            <PartRow key={id} id={id} editable />
          ))}
        </ul>
      ) : (
        <p className="hint">Keine freigegebenen Bauteile.</p>
      )}
      {asset.editable && <AddPartMenu />}
      <LockedParts ids={ids.filter((id) => !targetOf(asset, id))} />
    </div>
  );
}
