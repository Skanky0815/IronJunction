import type { Command, GameState, TimetableEntry } from '../../shared/types';
import { waitingTrains } from '../../simulation/dispatching';
import { upcomingTrains } from '../../simulation/timetable-preview';
import { trainLabel } from '../../simulation/train-numbers';
import {
  EntryRow,
  LOG_HEADINGS,
  PlannedRow,
  WaitingRow,
} from './train-log-rows';

type Props = { state: GameState; command: (c: Command) => void };

function LogHead() {
  return (
    <thead>
      <tr>
        {LOG_HEADINGS.map((title) => (
          <th key={title} scope="col">
            {title}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function waitingFor(state: GameState, entry: TimetableEntry) {
  const queue = waitingTrains(state);
  const index = queue.findIndex(
    (w) =>
      w.service === entry.service &&
      entry.arrival === null &&
      w.label === trainLabel(entry),
  );
  return { waiting: index >= 0 ? queue[index] : undefined, index };
}

function EntryRows({ state, command }: Props) {
  const manual = state.interlockingMode === 'manual';
  return state.timetable.entries.slice(-8).map((entry) => {
    const { waiting, index } = waitingFor(state, entry);
    return (
      <EntryRow
        key={`${entry.service}-${entry.number}-${entry.plannedArrival ?? entry.departure ?? 'x'}`}
        {...{ state, entry, waiting, command }}
        canPrecede={manual && index > 0}
      />
    );
  });
}

function UnannouncedRows({ state, command }: Props) {
  const manual = state.interlockingMode === 'manual';
  const queue = waitingTrains(state);
  return queue.map((waiting, index) =>
    state.timetable.entries.some(
      (e) => e.arrival === null && trainLabel(e) === waiting.label,
    ) ? null : (
      <WaitingRow
        key={waiting.service}
        {...{ state, waiting, command }}
        canPrecede={manual && index > 0}
      />
    ),
  );
}

export function TrainLog({ state, command }: Props) {
  const planned = upcomingTrains(state);
  const empty =
    !state.timetable.entries.length &&
    !planned.length &&
    !waitingTrains(state).length;
  return (
    <section className="train-log" aria-label="Zugmeldebuch">
      <h3>Zugmeldebuch</h3>
      {empty ? (
        <p className="subtle">Keine Zugfahrten geplant.</p>
      ) : (
        <table>
          <LogHead />
          <tbody>
            <EntryRows state={state} command={command} />
            <UnannouncedRows state={state} command={command} />
            {planned.map((train) => (
              <PlannedRow
                key={`${train.service}-${train.due}`}
                train={train}
                now={state.time}
              />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
