import { useChangeSound } from '../sound/useSounds';
import type { Command, GameState, TimetableEntry } from '../../shared/types';
import { stampDeadline } from '../../simulation/stamp-state';
import { trainLabel } from '../../simulation/train-numbers';
import { clockMinutes } from '../app/derive';
import { Stamp } from './train-log-rows';

type Props = {
  state: GameState;
  entry: TimetableEntry;
  command: (command: Command) => void;
};

const PENALTY = { late: 'verspätet', forgotten: 'vergessen' } as const;

function StampNote({ state, entry }: Omit<Props, 'command'>) {
  const deadline = stampDeadline(state, entry);
  if (entry.stampPenalty)
    return (
      <span className="log-stamp-note late">{PENALTY[entry.stampPenalty]}</span>
    );
  if (deadline === null) return null;
  const late = state.time > deadline;
  return (
    <span className={`log-stamp-note${late ? ' late' : ''}`}>
      {late ? 'verspätet' : `bis ${clockMinutes(deadline)}`}
    </span>
  );
}

function useStampSound(entry: TimetableEntry) {
  useChangeSound(
    entry.stamped,
    'stamp',
    entry.stamped !== null,
    entry.service + '-' + entry.number,
  );
}
export function EntryStamp({ state, entry, command }: Props) {
  useStampSound(entry);
  if (entry.stamped !== null || stampDeadline(state, entry) === null)
    return (
      <>
        <Stamp at={entry.stamped} />
        <StampNote state={state} entry={entry} />
      </>
    );
  return (
    <>
      <button
        className="secondary compact stamp-button"
        aria-label={`${trainLabel(entry)} stempeln`}
        onClick={() =>
          command({
            type: 'stampTrain',
            service: entry.service,
            number: entry.number,
          })
        }
      >
        Stempeln
      </button>
      <StampNote state={state} entry={entry} />
    </>
  );
}
