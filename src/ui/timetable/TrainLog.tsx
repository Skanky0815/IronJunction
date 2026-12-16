import { Fragment, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { Command, GameState, TimetableEntry } from '../../shared/types';
import { waitingTrains } from '../../simulation/dispatching';
import { dayTrains } from '../../simulation/timetable-preview';
import { dayOf } from '../../simulation/service-day';
import { TransferDraftList } from './TransferDraftList';
import { trainLabel } from '../../simulation/train-numbers';
import {
  EntryRow,
  LOG_HEADINGS,
  PlannedRow,
  WaitingRow,
} from './train-log-rows';

type Props = {
  state: GameState;
  command: (c: Command) => void;
  openDraft?: (locomotiveId: string) => void;
};
type Row = { at: number; key: string; node: (next: boolean) => ReactNode };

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

const entryTime = (e: TimetableEntry) =>
  e.plannedArrival ?? e.plannedDeparture ?? e.departure ?? e.arrival;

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

function entryRows({ state, command }: Props): Row[] {
  const manual = state.interlockingMode === 'manual';
  const today = dayOf(state.time);
  return state.timetable.entries
    .filter((e) => {
      const at = entryTime(e);
      return at === null || dayOf(at) === today;
    })
    .map((entry) => {
      const { waiting, index } = waitingFor(state, entry);
      const at = entryTime(entry) ?? state.time;
      return {
        at,
        key: `e-${entry.service}-${entry.number}-${at}`,
        node: (next) => (
          <EntryRow
            {...{ state, entry, waiting, command, next }}
            canPrecede={manual && index > 0}
          />
        ),
      };
    });
}

function waitingRows({ state, command }: Props): Row[] {
  const manual = state.interlockingMode === 'manual';
  return waitingTrains(state).flatMap((waiting, index) =>
    state.timetable.entries.some(
      (e) => e.arrival === null && trainLabel(e) === waiting.label,
    )
      ? []
      : [
          {
            at: waiting.planned,
            key: `w-${waiting.service}-${waiting.consistId}`,
            node: (next: boolean) => (
              <WaitingRow
                {...{ state, waiting, command, next }}
                canPrecede={manual && index > 0}
              />
            ),
          },
        ],
  );
}

function plannedRows(state: GameState): Row[] {
  return dayTrains(state).map((train) => ({
    at: train.plannedArrival,
    key: `p-${train.service}-${train.number}-${train.due}`,
    node: (next) => <PlannedRow train={train} now={state.time} next={next} />,
  }));
}

function useScrollToNext(rows: Row[]) {
  const body = useRef<HTMLTableSectionElement>(null);
  const has = rows.length > 0;
  useEffect(() => {
    body.current
      ?.querySelector('.next-train')
      ?.scrollIntoView?.({ block: 'center' });
  }, [has]);
  return body;
}

export function TrainLog(props: Props) {
  const rows = [
    ...entryRows(props),
    ...waitingRows(props),
    ...plannedRows(props.state),
  ].sort((a, b) => a.at - b.at);
  const next = rows.findIndex((r) => r.at >= props.state.time);
  const body = useScrollToNext(rows);
  return (
    <section className="train-log" aria-label="Zugmeldebuch">
      <h3>Zugmeldebuch</h3>
      <TransferDraftList state={props.state} open={props.openDraft} />
      {rows.length ? (
        <table>
          <LogHead />
          <tbody ref={body}>
            {rows.map((r, i) => (
              <Fragment key={r.key}>{r.node(i === next)}</Fragment>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="subtle">Keine Zugfahrten geplant.</p>
      )}
    </section>
  );
}
