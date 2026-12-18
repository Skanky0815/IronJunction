import { Search } from 'lucide-react';
import { useEditor } from './editor-context';
import { AssetThumb } from './AssetThumb';
import { confirmDiscard } from './use-unsaved';

function VariantSelect() {
  const { asset, state, dispatch, derived } = useEditor();
  const choose = (variant: string) =>
    confirmDiscard(derived.count) && dispatch({ type: 'open', asset, variant });
  return (
    <label className="field">
      Variante
      <select value={state.variant} onChange={(e) => choose(e.target.value)}>
        {asset.variants.map((v) => (
          <option key={v.id} value={v.id}>
            {v.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AssetSection() {
  const { asset, state, view, derived } = useEditor();
  const viewOnly = !asset.editable && derived.overridable.size === 0;
  return (
    <div className="asset-section">
      <AssetThumb asset={asset} variant={state.variant} />
      <p className="asset-name">{asset.label}</p>
      {viewOnly && (
        <p className="hint">
          Nur Ansicht: Für dieses Asset sind noch keine Bauteile freigegeben.
        </p>
      )}
      <VariantSelect />
      <button type="button" onClick={() => view.set({ picker: true })}>
        <Search size={14} aria-hidden="true" /> Asset wählen …
      </button>
    </div>
  );
}
