import type { Command, GameState, Interlocking } from '../../shared/types';
import { lineStatus } from '../../simulation/line-blocks';
import { linesOfBox, neighbourOf } from '../../simulation/neighbours';
import { useChangeSound } from '../sound/useSounds';
import { BlockCrank, useBlockCrank } from './BlockPermissionControl';
import { LineBlockField } from './LineBlockField';
import './line-block-apparatus.css';

type Props = {
  state: GameState;
  box: Interlocking;
  command: (command: Command) => void;
  onBlockHover: (blockId: string | null) => void;
};
type Lines = ReturnType<typeof linesOfBox>;

function byNeighbour(state: GameState, lines: Lines) {
  const groups = new Map<string, Lines>();
  for (const line of lines) {
    const { name } = neighbourOf(state.network, line.id);
    groups.set(name, [...(groups.get(name) ?? []), line]);
  }
  return [...groups];
}

function Crank({ state, lines }: { state: GameState; lines: Lines }) {
  const position = lines
    .map(({ id }) => lineStatus(state, id))
    .map((line) => line.operation?.kind ?? line.direction)
    .join();
  const turning = useBlockCrank(position);
  useChangeSound(position, 'crank', state.interlockingMode === 'manual');
  return (
    <span className="form-a-crank" data-cranking={turning}>
      <BlockCrank />
    </span>
  );
}

function Apparatus(props: Props & { lines: Lines }) {
  const { state, command, onBlockHover, lines } = props;
  const groups = byNeighbour(state, lines);
  const stacked = groups.some(([, tracks]) => tracks.length > 1);
  return (
    <section
      className={`line-block-apparatus ${stacked ? 'is-stacked' : ''}`}
      aria-label="Streckenblock und Erlaubnis"
    >
      {groups.map(([name, tracks]) => (
        <div className="line-block-tracks" key={name}>
          {tracks.map(({ id }) => (
            <LineBlockField
              key={id}
              {...{ state, id, command }}
              onHover={onBlockHover}
              apparatus
            />
          ))}
        </div>
      ))}
      <Crank state={state} lines={lines} />
    </section>
  );
}

export function LineBlockApparatus(props: Props) {
  const lines = linesOfBox(props.state.network, props.box.id);
  if (!lines.length) return null;
  return <Apparatus key={props.box.id} {...props} lines={lines} />;
}
