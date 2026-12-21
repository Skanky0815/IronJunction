import type { Network } from '../../shared/types';
import { useCallback, useState } from 'react';
import { actionsFor, CONTEXT_LABELS } from './actions';
import type { ShortcutAction, ShortcutContext } from './actions';
import {
  keysFor,
  resetAllBindings,
  resetBinding,
  useBindings,
} from './bindings';
import { keysLabel } from './keys';
import { useKeyCapture } from './KeyCapture';
import type { CaptureResult } from './KeyCapture';
import { Section } from '../handbook/Figure';

type RowProps = {
  action: ShortcutAction;
  editing: boolean;
  edit: (action: ShortcutAction) => void;
};

function BindingRow({ action, editing, edit }: RowProps) {
  const keys = keysFor(action);
  const changed = keysLabel(keys) !== keysLabel(action.keys);
  return (
    <div className="hb-binding" data-action={action.id}>
      <span>{action.label}</span>
      <kbd>{editing ? 'Taste drücken …' : keysLabel(keys)}</kbd>
      {!action.fixed && (
        <button
          className="secondary compact"
          aria-label={`Taste für ${action.label} ändern`}
          onClick={() => edit(action)}
        >
          {editing ? 'Esc bricht ab' : 'Ändern'}
        </button>
      )}
      {changed && (
        <button
          className="secondary compact"
          aria-label={`Standardtaste für ${action.label}`}
          onClick={() => resetBinding(action)}
        >
          Standard
        </button>
      )}
    </div>
  );
}

function ContextGroup({
  network,
  context,
  editing,
  edit,
}: {
  network: Network;
  context: ShortcutContext;
  editing: string | null;
  edit: RowProps['edit'];
}) {
  return (
    <Section title={CONTEXT_LABELS[context]} open={context === 'global'}>
      {actionsFor(network)
        .filter((a) => a.context === context)
        .map((action) => (
          <BindingRow
            key={action.id}
            action={action}
            editing={editing === action.id}
            edit={edit}
          />
        ))}
    </Section>
  );
}

const CONTEXTS: ShortcutContext[] = ['global', 'vehicle', 'interlocking'];

function KeyboardIntro() {
  return (
    <p className="hb-intro">
      Tasten wirken je nach Auswahl: Die Belegung des ausgewählten Elements hat
      Vorrang vor „Immer“. Gesperrte Aktionen bleiben auch per Taste gesperrt.
      Tab und Enter wählen Hebel und Schalter an und bedienen sie. Die Belegung
      wird in diesem Browser gespeichert.
    </p>
  );
}

function useRebinding() {
  const [editing, setEditing] = useState<ShortcutAction | null>(null);
  const [message, setMessage] = useState('');
  const done = useCallback((result: CaptureResult | null) => {
    setEditing(null);
    setMessage(result?.message ?? '');
  }, []);
  useKeyCapture(editing, done);
  return { editing, setEditing, message };
}

export function KeyboardSettings({ network }: { network: Network }) {
  useBindings();
  const { editing, setEditing, message } = useRebinding();
  return (
    <div className="hb-chapter" data-testid="keyboard-settings">
      <KeyboardIntro />
      {message && (
        <p className="hb-message" role="status">
          {message}
        </p>
      )}
      {CONTEXTS.map((context) => (
        <ContextGroup
          network={network}
          key={context}
          context={context}
          editing={editing?.id ?? null}
          edit={setEditing}
        />
      ))}
      <button className="secondary full" onClick={resetAllBindings}>
        Alle Standardtasten wiederherstellen
      </button>
    </div>
  );
}
