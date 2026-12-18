import { RotateCcw, Trash2 } from 'lucide-react';
import { useEditor } from './editor-context';
import { MmField } from './MmField';
import { MeasureInfo } from './MeasureInfo';
import { CopyNotice } from './CopyNotice';
import { OverrideNotice } from './OverrideNotice';
import type { FixedEdge } from './editor-edit';
import type { BoxField } from '../../rendering/asset-params';

const POSITION: [BoxField & ('x' | 'y' | 'z'), string][] = [
  ['x', 'Position X'],
  ['y', 'Position Y'],
  ['z', 'Position Z'],
];
const SIZE: [BoxField, string][] = [
  ['length', 'Länge'],
  ['width', 'Breite'],
  ['height', 'Höhe'],
];
const EDGES: [FixedEdge, string][] = [
  ['outer', 'Außen'],
  ['center', 'Mitte'],
  ['inner', 'Innen'],
];

function EdgeChoice() {
  const { state, dispatch } = useEditor();
  return (
    <fieldset className="edge-choice">
      <legend>Feste Kante beim Ändern der Maße</legend>
      {EDGES.map(([edge, label]) => (
        <label key={edge}>
          <input
            type="radio"
            name="edge"
            checked={state.edge === edge}
            onChange={() => dispatch({ type: 'edge', edge })}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

function EditableFields() {
  const { derived, actions } = useEditor();
  const values = derived.values!;
  return (
    <>
      <h3>Lage</h3>
      {POSITION.map(([field, label]) => (
        <MmField
          key={field}
          label={label}
          metres={values[field]}
          onCommit={(v) => actions.setField(field, v)}
          onNudge={(s, free) => actions.nudge(field, s, free)}
        />
      ))}
      <h3>Maße</h3>
      {SIZE.map(([field, label]) => (
        <MmField
          key={field}
          label={label}
          metres={values[field]}
          onCommit={(v) => actions.setField(field, v)}
        />
      ))}
      <EdgeChoice />
      <CopyNotice />
    </>
  );
}

function PartActions() {
  const { derived, actions } = useEditor();
  return (
    <div className="button-row">
      <button type="button" onClick={actions.reset}>
        <RotateCcw size={14} aria-hidden="true" /> Teil zurücksetzen
      </button>
      {derived.target?.kind === 'added' && (
        <button type="button" onClick={actions.remove}>
          <Trash2 size={14} aria-hidden="true" /> Entfernen
        </button>
      )}
    </div>
  );
}

export function PartInspector() {
  const { state, derived, asset } = useEditor();
  const id = state.selected!;
  const editable = !!derived.target && !!derived.values;
  return (
    <div className="part-inspector">
      <p className="selected-name">
        <code>{id.slice(asset.partPrefix.length) || id}</code>
      </p>
      <p className="status" data-editable={editable}>
        {editable ? 'Bearbeitbar' : 'Gesperrt · nur Ansicht'}
      </p>
      <OverrideNotice />
      {editable && <EditableFields />}
      {editable && <PartActions />}
      <MeasureInfo />
    </div>
  );
}
