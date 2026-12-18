import { PanelRightClose } from 'lucide-react';
import { useEditor } from './editor-context';
import { Rail } from './AssetColumn';
import { PartInspector } from './PartInspector';
import { AnchorInspector } from './AnchorInspector';
import { TemplatePanel } from './TemplatePanel';
import { HistoryButtons } from './HistoryButtons';

function InspectorBody() {
  const { state } = useEditor();
  if (state.anchor) return <AnchorInspector />;
  if (state.selected) return <PartInspector />;
  return (
    <p className="hint">Ein Bauteil in der Ansicht oder in der Liste wählen.</p>
  );
}

export function Inspector() {
  const { view } = useEditor();
  if (!view.options.right)
    return (
      <Rail
        side="right"
        label="Inspektor öffnen"
        onOpen={() => view.set({ right: true })}
      />
    );
  return (
    <aside className="editor-column right" aria-label="Inspektor">
      <div className="column-head inspector-head">
        <button
          type="button"
          className="icon"
          aria-label="Inspektor einklappen"
          onClick={() => view.set({ right: false })}
        >
          <PanelRightClose size={16} aria-hidden="true" />
        </button>
        <h2>Inspektor</h2>
      </div>
      <InspectorBody />
      <HistoryButtons />
      {view.options.template && <TemplatePanel />}
    </aside>
  );
}
