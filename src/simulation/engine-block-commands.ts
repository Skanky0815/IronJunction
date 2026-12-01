import type { GameState } from '../shared/types';
import { blockPostBusy, blockPostState } from './block-signals';
import { emit } from './engine-events';
import type { CommandOf } from './engine-command-types';
import { routeLabel } from './labels';

export function setBlockPostMode(
  s: GameState,
  command: CommandOf<'blockPostMode'>,
) {
  const post = blockPostState(s, command.postId);
  if (!post) throw Error('Unbekannte Blockstelle.');
  if (post.automatic === command.automatic) return;
  const busy = blockPostBusy(s, post.id);
  if (busy)
    throw Error(
      `Blockstelle ${post.id}: Fahrt ${routeLabel(s, busy)} hat bereits Fahrterlaubnis. Erst nach der Durchfahrt umschalten.`,
    );
  post.automatic = command.automatic;
  for (const signal of s.network.signals)
    if (signal.blockPost === post.id) signal.enabled = false;
  emit(
    s,
    command.automatic
      ? `Blockstelle ${post.id}: Selbstblock eingeschaltet.`
      : `Blockstelle ${post.id}: Bedienung von Hand. Blocksignale stehen auf Halt.`,
    'success',
  );
}
