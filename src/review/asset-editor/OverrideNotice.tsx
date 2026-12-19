import { useEditor } from './editor-context';
import { assetFamily } from './editor-family';
import { sharedWith } from './editor-shared';
import { useSharedIndex } from './use-shared';

export function OverrideNotice() {
  const { asset, state, derived } = useEditor();
  const index = useSharedIndex();
  const family = assetFamily(asset);
  if (derived.target?.kind !== 'override' || !family || !state.selected)
    return null;
  const id = derived.target.key ?? derived.target.id;
  const shared = index ? sharedWith(index, family, id) : [];
  const siblings = (index?.assets.get(family) ?? []).filter(
    (l) => l !== asset.label,
  );
  return (
    <div className="hint override-notice">
      {shared.length > 0 && (
        <p>Geteiltes Bauteil – Änderung gilt nur für dieses Asset.</p>
      )}
      {siblings.length > 0 && (
        <p>
          Gilt für alle Assets mit dem Baukasten „{family}“:{' '}
          {siblings.join(', ')}.
        </p>
      )}
      <p>Gespeichert in der Parameterdatei von „{family}“.</p>
    </div>
  );
}
