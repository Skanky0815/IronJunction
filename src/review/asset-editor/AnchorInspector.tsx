import { RotateCcw } from 'lucide-react';
import { useEditor } from './editor-context';
import { MmField } from './MmField';

const AXES = [
  ['x', 'X'],
  ['y', 'Y'],
  ['z', 'Z'],
] as const;

function AnchorFields({ id }: { id: string }) {
  const { state, derived, actions, asset } = useEditor();
  const at = derived.anchors.positions[id];
  const step = (free: boolean) => (free ? 1 : state.snapMm);
  return AXES.map(([axis, label]) => (
    <MmField
      key={axis}
      label={label}
      metres={at[axis]}
      disabled={!asset.editable}
      onCommit={(v) => actions.setAnchor(axis, v)}
      onNudge={(s, free) =>
        actions.setAnchor(axis, Math.round(at[axis] * 1000) + s * step(free))
      }
    />
  ));
}

export function AnchorInspector() {
  const { state, derived, actions, asset } = useEditor();
  const id = state.anchor!;
  if (!derived.anchors.positions[id]) return null;
  return (
    <div className="anchor-inspector">
      <p className="selected-name">
        <code>{id}</code>
      </p>
      <p className="status" data-editable={asset.editable}>
        Anker
      </p>
      <AnchorFields id={id} />
      {asset.editable && (
        <button type="button" onClick={actions.resetAnchor}>
          <RotateCcw size={14} aria-hidden="true" /> Anker zurücksetzen
        </button>
      )}
    </div>
  );
}
