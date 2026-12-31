import { hpLockReason, type Hp } from '../../simulation/signal-hp';
import { heldSignalRoute } from '../../simulation/route-levers';
import { signalFlankReason } from '../../simulation/signalling-flank';
import { signalOccupancy } from '../../simulation/signalling-aspects';
import { signalDesignation, signalName } from '../../shared/signal-labels';
import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import type {
  Command,
  GameState,
  LeverHover,
  Signal,
} from '../../shared/types';
import { signalLocked, signalHasRoute } from '../../simulation/signalling';
import { blockPostState } from '../../simulation/block-signals';
import { slotLockReason } from '../../simulation/signal-slots';
import { hoverHandlers } from '../interlocking/hover';
import { automaticBox } from '../interlocking/automatic';
import { useChangeSound } from '../sound/useSounds';

export type SignalLeverProps = {
  onHover?: (selection: LeverHover) => void;
  state: GameState;
  command: (c: Command) => void;
};

type LeverState = {
  selfBlock: boolean;
  missing: boolean;
  locked: boolean;
  pulled: boolean;
  flank: string | null;
  slot: string | null;
  hold: ReturnType<typeof signalOccupancy>;
};

function leverState(state: GameState, signal: Signal): LeverState {
  const block = !!signal.blockPost;
  const hasRoute =
    block ||
    signalHasRoute(state, signal.id) ||
    !!heldSignalRoute(state, signal);
  return {
    selfBlock: block && !!blockPostState(state, signal.blockPost!)?.automatic,
    missing: state.interlockingMode === 'manual' && !hasRoute,
    locked: signalLocked(state, signal.id),
    pulled: signal.enabled && hasRoute,
    flank: signalFlankReason(state, signal.id),
    hold: hasRoute ? signalOccupancy(state, signal.id) : null,
    slot: block ? null : slotLockReason(state, signal, !signal.enabled),
  };
}

function leverTitle(signal: Signal, s: LeverState) {
  if (s.selfBlock)
    return 'Selbstblock aktiv: Das Blocksignal stellt sich selbst';
  if (s.flank) return s.flank;
  if (s.missing) return 'Zuerst Fahrstraße sperren';
  if (s.locked) return 'Durch Fahrstraße verriegelt';
  if (s.hold)
    return (
      s.hold.reason +
      ' · ' +
      (s.slot ??
        (signal.enabled ? 'Anforderung zurücknehmen' : 'Fahrt anfordern'))
    );
  if (s.slot) return s.slot;
  return signal.enabled
    ? 'Auf Halt stellen'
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

function useSignalLeverSound(
  state: GameState,
  signal: Signal,
  pulled: boolean,
) {
  const box = { id: signal.blockPost ?? '' };
  useChangeSound(pulled, 'lever', !automaticBox(state, box));
}

type HandleProps = ButtonProps & { lever: LeverState; hp?: Hp };

function moveLever({ command, signal, hp }: HandleProps) {
  command({
    type: 'signal',
    signalId: signal.id,
    enabled: !signal.enabled,
    hp,
  });
}

function SignalLeverButton(props: HandleProps) {
  const { state, signal, lever: s, hp } = props;
  const reason = hp && hpLockReason(state, signal, hp);
  const pulled = s.pulled && !reason;
  const suffix = hp === 2 ? '(2)' : '';
  const name = signalName(state.network, signal.id) + suffix;
  useSignalLeverSound(state, signal, pulled);
  return (
    <button
      className={`mechanical-lever signal-lever ${pulled ? 'reversed' : ''}`}
      disabled={!!reason || leverDisabled(signal, s)}
      data-guide={!reason ? `signal-${signal.id}` : undefined}
      aria-label={`Signalhebel ${name} umlegen`}
      aria-pressed={pulled}
      aria-description={reason ?? s.hold?.reason}
      title={reason ?? leverTitle(signal, s)}
      onClick={() => moveLever(props)}
    >
      <MechanicalLeverGraphic
        color="#a14f3a"
        reversed={pulled}
        label={signalDesignation(state.network, signal) + suffix}
      />
    </button>
  );
}

function Handles(props: ButtonProps & { paired: boolean; lever: LeverState }) {
  if (!props.paired) return <SignalLeverButton {...props} />;
  return (
    <div
      className="signal-pair"
      role="group"
      aria-label={`Doppelhebel ${props.signal.id}`}
    >
      <SignalLeverButton {...props} hp={1} />
      <SignalLeverButton {...props} hp={2} />
    </div>
  );
}

export function SignalLever(props: ButtonProps & { paired: boolean }) {
  const { signal, onHover } = props;
  const lever = leverState(props.state, signal);
  const hold = lever.hold;
  return (
    <div
      {...hoverHandlers(
        () => onHover?.({ kind: 'signal', id: signal.id }),
        () => onHover?.(null),
      )}
    >
      <Handles {...props} lever={lever} />
      {hold && (
        <span
          className="signal-occupancy"
          role="status"
          title={hold.reason}
          aria-label={hold.reason}
        >
          <strong>Halt</strong>
          {hold.track ?? 'Block'} belegt
        </span>
      )}
    </div>
  );
}
