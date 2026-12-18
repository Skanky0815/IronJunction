import { Redo2, Undo2 } from 'lucide-react';
import { useEditor } from './editor-context';

export function HistoryButtons() {
  const { state, actions } = useEditor();
  return (
    <div className="button-row">
      <button
        type="button"
        disabled={!state.past.length}
        onClick={actions.undo}
        title="Strg/Cmd+Z"
      >
        <Undo2 size={14} aria-hidden="true" /> Rückgängig
      </button>
      <button
        type="button"
        disabled={!state.future.length}
        onClick={actions.redo}
        title="Strg/Cmd+Umschalt+Z"
      >
        <Redo2 size={14} aria-hidden="true" /> Wiederholen
      </button>
    </div>
  );
}
