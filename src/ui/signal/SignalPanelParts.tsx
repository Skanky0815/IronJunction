import { signalDesignation, signalName } from '../../shared/signal-labels';
import { Flag, LockKeyhole } from 'lucide-react';
import type { Command, GameState, Selection, Signal } from '../../shared/types';
import { useShortcut } from '../keyboard/useShortcut';

export type SignalMode = {
  automatic: boolean;
  selfBlock: boolean;
  blockReason: string | null;
  locked: boolean;
  missingRoute: boolean;
};

function signalTitle(signal: Signal) {
  if (signal.groupEdges) return 'Gruppenausfahrsignal';
  if (signal.blockPost) return 'Blocksignal';
  if (signal.kind === 'semaphore') return 'Formhauptsignal';
  return signal.kind === 'distant' ? 'Formvorsignal' : 'Gleissperrsignal';
}

export function SignalHeading({ signal }: { signal: Signal }) {
  return (
    <>
      <span className="type-pill">PREUSSISCH GEPRÄGT · UM 1920</span>
      <h2>
        {signalTitle(signal)} {signalDesignation(signal)}
      </h2>
      <p className="panel-description">
        {signal.name} · Stellwerk {signal.interlockingId}
      </p>
    </>
  );
}

export function SignalNotes({ signal }: { signal: Signal }) {
  return (
    <>
      {signal.groupEdges && (
        <p className="panel-description">
          Gemeinsame Ausfahrt für Übergabe I, II und III nach{' '}
          {signal.position.direction === 1 ? 'Osten' : 'Westen'}, vor der
          Einmündung ins Hauptgleis. Die örtlichen Gleissperrsignale bestimmen,
          welches Gleis seine Fahrt erhält; das Gleissperrsignal des abfahrenden
          Gleises muss vorher gezogen sein.
        </p>
      )}
      {signal.trainControlledBy && (
        <p className="panel-description">
          Mit Hauptsignal {signal.trainControlledBy} kombiniert: Zugfahrten
          erhalten ihre Freigabe am Hauptsignal. Dieser Hebel bedient die
          Rangierfreigabe und muss vor dem Hauptsignal gezogen werden.
        </p>
      )}
    </>
  );
}

function statusHeadline(signal: Signal, m: SignalMode) {
  if (m.automatic) return `Folgt automatisch Hauptsignal ${signal.distantFor}`;
  if (m.selfBlock) return 'Selbstblock: stellt sich nach Freimeldung selbst';
  if (m.missingRoute) return 'Fahrstraße noch nicht gesperrt';
  return signal.enabled
    ? 'Freigabe bei gültiger Fahrstraße angefordert'
    : 'Halt angefordert';
}

function statusDetail(m: SignalMode) {
  if (m.automatic)
    return 'Eigenständiges zweibegriffiges Vorsignal; kein Haltpunkt und kein Bedienhebel.';
  if (m.blockReason) return m.blockReason;
  if (m.selfBlock) return 'Block frei; Fahrt nur in Erlaubnisrichtung.';
  return m.locked
    ? 'Signalhebel durch Fahrstraße verriegelt'
    : 'Ohne gültige Fahrstraße bleibt das Signal in Haltstellung';
}

export function SignalStatus({ signal, m }: { signal: Signal; m: SignalMode }) {
  return (
    <div className="order-status">
      <Flag size={16} />
      <span>
        <b>{statusHeadline(signal, m)}</b>
        <small>{statusDetail(m)}</small>
      </span>
    </div>
  );
}

function actionText(signal: Signal, m: SignalMode) {
  if (m.automatic) return `Automatisch mit ${signal.distantFor}`;
  if (m.selfBlock) return 'Selbstblock aktiv';
  if (m.missingRoute) return 'Fahrstraße zuerst sperren';
  return signal.enabled ? 'Signal sperren' : 'Signal freigeben';
}

export function SignalAction({
  signal,
  m,
  command,
}: {
  signal: Signal;
  m: SignalMode;
  command: (c: Command) => void;
}) {
  const shortcut = useShortcut('signal-toggle', 'Signal stellen');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className="primary full"
      disabled={m.automatic || m.selfBlock || m.locked || m.missingRoute}
      onClick={() =>
        command({
          type: 'signal',
          signalId: signal.id,
          enabled: !signal.enabled,
        })
      }
    >
      {m.locked ? <LockKeyhole size={15} /> : <Flag size={15} />}
      {actionText(signal, m)}
    </button>
  );
}

export function StationSignalList({
  state,
  signal,
  select,
}: {
  state: GameState;
  signal: Signal;
  select: (s: Selection) => void;
}) {
  return (
    <div className="switch-list">
      {state.network.signals.map((s) => (
        <button
          key={s.id}
          className={s.id === signal.id ? 'selected' : ''}
          onClick={() => select({ kind: 'signal', id: s.id })}
        >
          <Flag size={14} />
          <b>{signalName(state.network, s.id)}</b>
          <span>{s.name}</span>
        </button>
      ))}
    </div>
  );
}
