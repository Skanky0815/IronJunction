import {
  groundSignalPlacement,
  distantSignalPlacement,
  mainSignalPlacement,
} from '../rendering/signal-placement';
import { interlockingConfiguration } from '../simulation/interlocking-system';
import { Crosshair } from 'lucide-react';
import type { Command, GameState, Selection, Signal } from '../shared/types';
import {
  signalAspect,
  signalLocked,
  signalHasRoute,
} from '../simulation/signalling';
import { signalLabel } from './signal/signal-label';
import { blockPostState, blockSignalReason } from '../simulation/block-signals';
import {
  DistantGraphic,
  GroundGraphic,
  SemaphoreGraphic,
} from './signal/SignalGraphics';
import { SignalLever } from './signal/SignalLever';
import {
  SignalAction,
  SignalHeading,
  SignalNotes,
  SignalStatus,
  StationSignalList,
} from './signal/SignalPanelParts';
import { useShortcut } from './keyboard/useShortcut';

export { signalLabel };

function SignalGraphic({
  state,
  signal,
}: {
  state: GameState;
  signal: Signal;
}) {
  const aspect = signalAspect(state, signal.id),
    clear = aspect !== 'halt';
  if (signal.kind === 'semaphore')
    return <MainSignalGraphic state={state} signal={signal} aspect={aspect} />;
  if (signal.kind === 'distant') {
    const p = distantSignalPlacement(state.network, signal);
    return <DistantGraphic clear={clear} yaw={p.yaw} mirrored={p.mirrored} />;
  }
  const { mirrored } = groundSignalPlacement(state.network, signal);
  return <GroundGraphic clear={clear} signal={signal} mirrored={mirrored} />;
}

function MainSignalGraphic({
  state,
  signal,
  aspect,
}: {
  state: GameState;
  signal: Signal;
  aspect: ReturnType<typeof signalAspect>;
}) {
  const placement = mainSignalPlacement(state.network, signal);
  return (
    <SemaphoreGraphic
      signal={signal}
      clear={aspect !== 'halt'}
      aspect={aspect}
      yaw={placement.yaw}
      wingSide={placement.wingSide}
      mirrored={placement.mirrored}
    />
  );
}

export function SignalPreview({
  state,
  signal,
}: {
  state: GameState;
  signal: Signal;
}) {
  return (
    <svg
      className="signal-preview"
      data-aspect={signalAspect(state, signal.id)}
      viewBox="0 0 170 160"
      role="img"
      aria-label={`${signal.id}: Signal ${signalLabel(state, signal)}`}
    >
      <path d="M30 147H142" stroke="#bfc6b2" strokeWidth="2" />
      <SignalGraphic state={state} signal={signal} />
      <text x="115" y="129" fill="#8b967e" fontSize="10">
        {signal.id}
      </text>
    </svg>
  );
}

function signalMode(state: GameState, signal: Signal) {
  const automatic = signal.kind === 'distant';
  const post = signal.blockPost
    ? blockPostState(state, signal.blockPost)
    : undefined;
  return {
    automatic,
    selfBlock: !!post?.automatic,
    blockReason: post ? blockSignalReason(state, signal) : null,
    locked: signalLocked(state, signal.id),
    missingRoute:
      !automatic &&
      !post &&
      state.interlockingMode === 'manual' &&
      !signalHasRoute(state, signal.id),
  };
}

type SignalPanelProps = {
  state: GameState;
  signal: Signal;
  command: (c: Command) => void;
  focus: () => void;
  select: (s: Selection) => void;
};

function SignalFooter({ state, signal, focus, select }: SignalPanelProps) {
  const shortcut = useShortcut('signal-focus', 'Signal im Detail');
  return (
    <>
      <button
        {...shortcut.props}
        title={shortcut.title}
        className="secondary full geometry-focus"
        onClick={focus}
      >
        <Crosshair size={15} />
        Signal im Detail
      </button>
      <p className="subtle">
        Die Formstellung folgt der tatsächlich reservierten Fahrt. Nach
        Vorbeifahrt der Verbandsspitze fällt das Signal auf Halt zurück; die
        Fahrstraße bleibt für die nachlaufenden Wagen gesichert.
      </p>
      <div className="section-title">SIGNALE IM BAHNHOF</div>
      <StationSignalList state={state} signal={signal} select={select} />
    </>
  );
}

export function SignalPanel(props: SignalPanelProps) {
  const { state, signal, command } = props;
  const m = signalMode(state, signal);
  return (
    <div className="panel-content signal-panel">
      <SignalHeading signal={signal} />
      <SignalNotes signal={signal} />
      <div className="historic-signal">
        <SignalPreview state={state} signal={signal} />
        <b>Signal {signalLabel(state, signal)}</b>
      </div>
      <SignalStatus signal={signal} m={m} />
      <SignalAction signal={signal} m={m} command={command} />
      <SignalFooter {...props} />
    </div>
  );
}

function LeverBankHelp({ compact }: { compact: boolean }) {
  return (
    <p className={`subtle ${compact ? 'compact-help' : ''}`}>
      Fahrziel wählen und bei Bedarf eine Fahrstraße vorbereiten. Nach
      Signalfreigabe fährt die Lok automatisch weiter. Das Signal zeigt erst bei
      gesichertem Fahrweg Fahrt; bei Halt fährt die T3 höchstens bis zehn Meter
      vor das zuständige Signal. Beim Rangieren bleiben Hauptsignale auf Hp 0;
      für Zugfahrten erst das Gleissperrsignal, dann das Hauptsignal ziehen.
    </p>
  );
}

type SignalLeverBankProps = {
  onHover?: (selection: Selection) => void;
  compact?: boolean;
  state: GameState;
  interlockingId: string;
  command: (c: Command) => void;
  select: (s: Selection) => void;
};

function leverSignals(state: GameState, interlockingId: string) {
  return (
    interlockingConfiguration(state.network, interlockingId)?.signals ?? []
  ).filter((sig) => sig.kind !== 'distant');
}

export function SignalLeverBank({
  compact = false,
  interlockingId,
  ...props
}: SignalLeverBankProps) {
  const signals = leverSignals(props.state, interlockingId);
  return (
    <>
      {!compact && (
        <div className="section-title">
          SIGNALHEBEL<span>TAGBILDER · UM 1920</span>
        </div>
      )}
      <div className={`signal-lever-bank ${compact ? 'compact' : ''}`}>
        {signals.map((signal) => (
          <SignalLever
            key={signal.id}
            {...props}
            compact={compact}
            signal={signal}
          />
        ))}
      </div>
      <LeverBankHelp compact={compact} />
    </>
  );
}
