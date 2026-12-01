import type {
  Command,
  GameState,
  Interlocking,
  Signal,
} from '../../shared/types';
import {
  blockPostState,
  blockSignalReason,
} from '../../simulation/block-signals';
import { signalAspect } from '../../simulation/signalling';

type CommandFn = (c: Command) => void;

function postSignals(state: GameState, postId: string) {
  return state.network.signals.filter((sig) => sig.blockPost === postId);
}

function signalTitle(state: GameState, signal: Signal) {
  const reason = blockSignalReason(state, signal);
  return `${signal.name}: ${signalAspect(state, signal.id) === 'halt' ? 'Halt' : 'Fahrt'}${reason ? ` · ${reason}` : ''}`;
}

function BlockSignalLamp({
  state,
  signal,
}: {
  state: GameState;
  signal: Signal;
}) {
  const halt = signalAspect(state, signal.id) === 'halt';
  return (
    <span
      className={`track-lamp block-signal-lamp is-${halt ? 'occupied' : 'free'}`}
      data-testid={`block-signal-${signal.id}`}
      data-aspect={halt ? 'halt' : 'proceed'}
      title={signalTitle(state, signal)}
    >
      <i aria-hidden="true" />
      {signal.id}
    </span>
  );
}

function ModeButton({
  postId,
  automatic,
  command,
}: {
  postId: string;
  automatic: boolean;
  command: CommandFn;
}) {
  return (
    <button
      type="button"
      className={`block-post-mode ${automatic ? 'is-automatic' : ''}`}
      aria-pressed={automatic}
      aria-label={`Selbstblock ${postId} ${automatic ? 'ausschalten' : 'einschalten'}`}
      title={
        automatic
          ? 'Selbstblock aktiv: Blocksignale stellen sich nach Freimeldung selbst. Klicken für Bedienung von Hand.'
          : 'Bedienung von Hand: Signalhebel stellen. Klicken für Selbstblock.'
      }
      onClick={() =>
        command({ type: 'blockPostMode', postId, automatic: !automatic })
      }
    >
      {automatic ? 'SELBSTBLOCK' : 'VON HAND'}
    </button>
  );
}

export function BlockPostField({
  state,
  box,
  command,
}: {
  state: GameState;
  box: Interlocking;
  command: CommandFn;
}) {
  const postId = state.network.signals.find(
    (sig) => sig.interlockingId === box.id && sig.blockPost,
  )?.blockPost;
  const post = postId ? blockPostState(state, postId) : undefined;
  if (!post) return null;
  return (
    <span className="block-post" data-testid={`block-post-${post.id}`}>
      {postSignals(state, post.id).map((signal) => (
        <BlockSignalLamp key={signal.id} state={state} signal={signal} />
      ))}
      <ModeButton
        postId={post.id}
        automatic={post.automatic}
        command={command}
      />
    </span>
  );
}
