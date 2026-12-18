import { useEditor } from './editor-context';

export function CopyNotice() {
  const { state, dispatch, actions } = useEditor();
  if (!state.pendingCopy) return null;
  return (
    <div className="notice" role="alert">
      Dieses Teil ist mit einem anderen Asset verknüpft. Eine Maßänderung macht
      daraus eine eigene Kopie, die spätere Änderungen am Original nicht mehr
      übernimmt.
      <div className="button-row">
        <button type="button" onClick={actions.confirmCopy}>
          Als Kopie ändern
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'pendingCopy', pending: null })}
        >
          Verknüpfung behalten
        </button>
      </div>
    </div>
  );
}
