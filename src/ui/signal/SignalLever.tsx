import { signalDesignation, signalName } from '../../shared/signal-labels';
import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import type { Command, GameState, Selection, Signal } from '../../shared/types';
import {
  signalFlankReason,
  signalLocked,
  signalHasRoute,
} from '../../simulation/signalling';
import { blockPostState } from '../../simulation/block-signals';
import { slotLockReason } from '../../simulation/signal-slots';
import { hoverHandlers, inspectionHandlers } from '../interlocking/hover';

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

function leverDisabled(signal: Signal, s: LeverState) {
  return (
    s.selfBlock ||
    s.locked ||
    s.missing ||
    !!s.slot ||
    (!!s.flank && !signal.enabled)
  );
}

type ButtonProps = SignalLeverProps & { signal: Signal };

function SignalLeverButton({ state, signal, command }: ButtonProps) {
  const s = leverState(state, signal);
  return (
    <button
      className={`mechanical-lever signal-lever ${s.pulled ? 'reversed' : ''}`}
      disabled={leverDisabled(signal, s)}
      data-guide={`signal-${signal.id}`}
      aria-label={`Signalhebel ${signalName(state.network, signal.id)} umlegen`}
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
      <MechanicalLeverGraphic
        color="#a14f3a"
        reversed={s.pulled}
        label={signalDesignation(signal)}
      />
    </button>
  );
}

export function SignalLever(props: SignalLeverProps & { signal: Signal }) {
  const { signal, onHover } = props;
  return (
    <div
      {...inspectionHandlers(() =>
        props.select({ kind: 'signal', id: signal.id }),
      )}
      {...hoverHandlers(
        () => onHover?.({ kind: 'signal', id: signal.id }),
        () => onHover?.(null),
      )}
    >
      <SignalLeverButton {...props} />
    </div>
  );
}
