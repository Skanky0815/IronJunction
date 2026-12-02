import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import type { Command, GameState, Selection, Signal } from '../../shared/types';
import {
  signalFlankReason,
  signalLocked,
  signalHasRoute,
} from '../../simulation/signalling';
import { blockPostState } from '../../simulation/block-signals';
import { slotLockReason } from '../../simulation/signal-slots';
import { hoverHandlers } from '../interlocking/hover';
import { compactAspectLabel, signalLabel } from './signal-label';

export type SignalLeverProps = {
  onHover?: (selection: Selection) => void;
  compact: boolean;
  state: GameState;
  command: (c: Command) => void;
  select: (s: Selection) => void;
};

type LeverState = {
  selfBlock: boolean;
  missing: boolean;
  locked: boolean;
  pulled: boolean;
  flank: string | null;
  slot: string | null;
};

function leverState(state: GameState, signal: Signal): LeverState {
  const block = !!signal.blockPost;
  const hasRoute = block || signalHasRoute(state, signal.id);
  return {
    selfBlock: block && !!blockPostState(state, signal.blockPost!)?.automatic,
    missing: state.interlockingMode === 'manual' && !hasRoute,
    locked: signalLocked(state, signal.id),
    pulled: signal.enabled && hasRoute,
    flank: signalFlankReason(state, signal.id),
    slot: block ? null : slotLockReason(state, signal, !signal.enabled),
  };
}

function leverTitle(signal: Signal, s: LeverState) {
  if (s.selfBlock)
    return 'Selbstblock aktiv: Das Blocksignal stellt sich selbst';
  if (s.flank) return s.flank;
  if (s.missing) return 'Zuerst Fahrstraße sperren';
  if (s.locked) return 'Durch Fahrstraße verriegelt';
  if (s.slot) return s.slot;
  return signal.enabled
    ? 'Halt anfordern'
    : 'Freigabe bei gültiger Fahrstraße anfordern';
}

function leverText(signal: Signal, s: LeverState, compact: boolean) {
  if (s.selfBlock) return compact ? 'SELBST' : 'SELBSTBLOCK';
  if (s.flank) return compact ? 'FLANKE' : 'FLANKENSCHUTZ';
  if (s.missing) return compact ? '—' : 'FAHRSTRASSE FEHLT';
  if (s.locked) return compact ? 'VERR.' : 'VERRIEGELT';
  if (s.slot) return compact ? 'VERSCHL.' : 'VERSCHLOSSEN';
  if (signal.enabled) return compact ? 'FREI' : 'FREIGABE ANGEF.';
  return compact ? 'HALT' : 'HALT ANGEF.';
}

function leverDisabled(signal: Signal, s: LeverState) {
  return (
    s.selfBlock ||
    s.locked ||
    s.missing ||
    !!s.slot ||
    (!!s.flank && !signal.enabled)
  );
}

function SignalLeverButton({
  state,
  signal,
  command,
  compact,
}: SignalLeverProps & { signal: Signal }) {
  const s = leverState(state, signal);
  return (
    <button
      className={`mechanical-lever signal-lever ${s.pulled ? 'reversed' : ''}`}
      disabled={leverDisabled(signal, s)}
      aria-label={`Signalhebel ${signal.id} umlegen`}
      aria-pressed={s.pulled}
      title={leverTitle(signal, s)}
      onClick={() =>
        command({
          type: 'signal',
          signalId: signal.id,
          enabled: !signal.enabled,
        })
      }
    >
      <MechanicalLeverGraphic color="#a14f3a" reversed={s.pulled} />
      <b>{signal.id}</b>
      <small>{leverText(signal, s, compact)}</small>
    </button>
  );
}

export function SignalLever(props: SignalLeverProps & { signal: Signal }) {
  const { state, signal, compact, select, onHover } = props;
  return (
    <div
      {...hoverHandlers(
        () => onHover?.({ kind: 'signal', id: signal.id }),
        () => onHover?.(null),
      )}
    >
      <SignalLeverButton {...props} />
      <button
        className="signal-details"
        onClick={() => select({ kind: 'signal', id: signal.id })}
      >
        {compact
          ? compactAspectLabel(state, signal)
          : `Signal ${signalLabel(state, signal)}`}
      </button>
    </div>
  );
}
