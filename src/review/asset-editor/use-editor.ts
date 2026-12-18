import { useEffect, useReducer } from 'react';
import { editorAsset } from './editor-catalogue';
import { editorReducer, openState } from './editor-state';
import { readLocation, writeLocation } from './editor-url';

function initial() {
  const loc = readLocation();
  const asset = editorAsset(loc.asset ?? 'pwpost');
  const variant =
    asset.variants.find((v) => v.id === loc.variant)?.id ??
    asset.variants[0].id;
  return openState(asset, variant, loc.part);
}

export function useEditorState() {
  const [state, dispatch] = useReducer(editorReducer, undefined, initial);
  useEffect(
    () =>
      writeLocation({
        asset: state.assetId,
        variant: state.variant,
        part: state.selected,
      }),
    [state.assetId, state.variant, state.selected],
  );
  return { state, dispatch, asset: editorAsset(state.assetId) };
}
export type EditorStore = ReturnType<typeof useEditorState>;
