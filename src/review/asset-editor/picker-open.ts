import { useEditor } from './editor-context';
import type { EditorAsset } from './editor-assets';
import { confirmDiscard } from './use-unsaved';

export function useOpenAsset() {
  const { dispatch, view, derived } = useEditor();
  return (
    asset: EditorAsset,
    variant = asset.variants[0].id,
    part: string | null = null,
  ) => {
    if (!asset.available || !confirmDiscard(derived.count)) return;
    dispatch({ type: 'open', asset, variant, selected: part });
    view.set({ picker: false });
    view.showView(view.options.view);
  };
}
