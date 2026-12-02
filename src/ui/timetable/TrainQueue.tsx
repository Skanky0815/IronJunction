import type { Command, GameState } from '../../shared/types';
import { waitingTrains, type WaitingTrain } from '../../simulation/dispatching';
import { clockMinutes } from '../app/derive';

type Props = { state: GameState; command: (c: Command) => void };

function waitReason(state: GameState, train: WaitingTrain) {
  return state[train.service]?.waitReason || 'Bereit zur Einfahrt';
}

function PrecedenceButton({
  train,
  command,
}: Pick<Props, 'command'> & { train: WaitingTrain }) {
  return (
    <button
      className="secondary"
      aria-label={`${train.label} vorlassen`}
      onClick={() =>
        command({ type: 'givePrecedence', service: train.service })
      }
    >
      Vorlassen
    </button>
  );
}

function QueueRow({
  state,
  command,
  train,
  first,
}: Props & { train: WaitingTrain; first: boolean }) {
  const manual = state.interlockingMode === 'manual';
  return (
    <li className={first ? 'queue-row first' : 'queue-row'}>
      <span>
        <b>{train.label}</b>
        <small>
          Soll an {clockMinutes(train.planned)}
          {train.late ? ' · verspätet' : ''}
          {train.preferred ? ' · vorgelassen' : ''}
        </small>
        <small>{waitReason(state, train)}</small>
      </span>
      {manual && !first && <PrecedenceButton train={train} command={command} />}
    </li>
  );
}

export function TrainQueue({ state, command }: Props) {
  const queue = waitingTrains(state);
  return (
    <section className="train-queue" aria-label="Zugfolge">
      <h3>Zugfolge</h3>
      {queue.length === 0 ? (
        <p className="subtle">Kein Zug wartet auf Einfahrt.</p>
      ) : (
        <ol>
          {queue.map((train, i) => (
            <QueueRow
              key={train.service}
              {...{ state, command, train }}
              first={i === 0}
            />
          ))}
        </ol>
      )}
    </section>
  );
}
