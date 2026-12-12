import type { Command, GameState, Interlocking } from '../../shared/types';
import { LineBlockField } from './LineBlockField';
import './line-block-apparatus.css';

type Props = {
  state: GameState;
  box: Interlocking;
  command: (command: Command) => void;
  onBlockHover: (blockId: string | null) => void;
};

export function LineBlockApparatus({
  state,
  box,
  command,
  onBlockHover,
}: Props) {
  const lines = state.network.lines.filter(
    (line) =>
      line.interlockingId === box.id &&
      state.network.portals.some((p) => p.lineId === line.id),
  );
  if (!lines.length) return null;
  return (
    <section
      className="line-block-apparatus"
      aria-label="Streckenblock und Erlaubnis"
    >
      {lines.map((line) => (
        <LineBlockField
          key={line.id}
          state={state}
          id={line.id}
          command={command}
          onHover={onBlockHover}
          apparatus
        />
      ))}
    </section>
  );
}
