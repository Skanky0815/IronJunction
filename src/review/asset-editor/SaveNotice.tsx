import { useState } from 'react';
import { useEditor } from './editor-context';
import { takeSavedNotice } from './editor-client';
import type { SaveState } from './editor-state';

function SavedAfterReload() {
  const [file, setFile] = useState(takeSavedNotice);
  if (!file) return null;
  return (
    <div className="save-notice" data-status="saved" role="status">
      Gespeichert in <code>{file}</code>. Die Ansicht zeigt den gespeicherten
      Stand; die Änderung im git diff prüfen.
      <button type="button" onClick={() => setFile(null)}>
        Schließen
      </button>
    </div>
  );
}

function Conflict({ save }: { save: SaveState }) {
  return (
    <div className="save-notice" data-status="conflict" role="alert">
      <strong>Konflikt – nichts geschrieben.</strong> Die Datei{' '}
      <code>{save.file}</code> hat sich seit dem Laden geändert:
      <ul>
        {save.conflicts?.map((c) => (
          <li key={c.change}>
            {c.change}: erwartet {JSON.stringify(c.expected)}, gefunden{' '}
            {JSON.stringify(c.found)}
          </li>
        ))}
      </ul>
      Seite neu laden, um den aktuellen Stand zu übernehmen.
    </div>
  );
}

export function SaveNotice() {
  const { state } = useEditor();
  const save = state.save;
  if (save.status === 'conflict') return <Conflict save={save} />;
  if (save.status !== 'unavailable' && save.status !== 'invalid')
    return <SavedAfterReload />;
  const title =
    save.status === 'unavailable'
      ? 'Speichern nicht verfügbar.'
      : 'Nicht gespeichert.';
  return (
    <div className="save-notice" data-status={save.status} role="alert">
      <strong>{title}</strong> {save.message}
    </div>
  );
}
