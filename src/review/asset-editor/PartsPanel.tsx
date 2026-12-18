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

function PartList(props: { title: string; ids: string[]; editable: boolean }) {
  return (
    <>
      <h3>
        {props.title} ({props.ids.length})
      </h3>
      <ul className="part-list">
        {props.ids.map((id) => (
          <PartRow key={id} id={id} editable={props.editable} />
        ))}
      </ul>
    </>
  );
}

export function PartsPanel() {
  const { asset, derived } = useEditor();
  const [filter, setFilter] = useState('');
  const ids = usePartIds().filter((id) => id.includes(filter));
  const editable = (id: string) => !!targetOf(asset, id, derived.overridable);
  return (
    <div className="parts-panel">
      <input
        type="search"
        placeholder="Bauteil filtern"
        aria-label="Bauteile filtern"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {asset.editable && <AddPartMenu />}
      <PartList title="Bearbeitbar" ids={ids.filter(editable)} editable />
      <PartList
        title="Gesperrt"
        ids={ids.filter((id) => !editable(id))}
        editable={false}
      />
    </div>
  );
}
