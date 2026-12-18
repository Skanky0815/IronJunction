import { useEffect, useState } from 'react';
import { EditorContext } from './editor-context';
import { useEditorState } from './use-editor';
import { useDerived } from './use-derived';
import { useActions } from './use-actions';
import { useViewOptions } from './use-view-options';
import { useShortcuts } from './use-shortcuts';
import { useUnsavedWarning } from './use-unsaved';
import { serviceReady } from './editor-client';
import { EditorHeader } from './EditorHeader';
import { AssetColumn } from './AssetColumn';
import { Toolbar } from './Toolbar';
import { ViewportView } from './ViewportView';
import { Inspector } from './Inspector';
import { SaveNotice } from './SaveNotice';
import { ShortcutHelp } from './ShortcutHelp';
import { AssetPicker } from './AssetPicker';

function useServiceReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void serviceReady().then(setReady);
  }, []);
  return ready;
}

export function AssetEditor() {
  const store = useEditorState();
  const derived = useDerived(store.asset, store.state);
  const actions = useActions(store, derived);
  const view = useViewOptions();
  const ready = useServiceReady();
  const value = { ...store, derived, actions, view, ready };
  useShortcuts(value);
  useUnsavedWarning(derived.count);
  const { left, right, help, picker } = view.options;
  return (
    <EditorContext.Provider value={value}>
      <div className="asset-editor" data-left={left} data-right={right}>
        <EditorHeader />
        <AssetColumn />
        <main className="editor-stage" aria-label="3D-Ansicht">
          <Toolbar />
          <ViewportView />
          <SaveNotice />
        </main>
        <Inspector />
        {help && <ShortcutHelp />}
        {picker && <AssetPicker />}
      </div>
    </EditorContext.Provider>
  );
}
