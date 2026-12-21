import { runFeatures } from '../../simulation/operating-runs';
import { useEffect, useRef } from 'react';
import type { Command, GameState } from '../../shared/types';
import { stationTimetable } from '../../simulation/station-timetable';
import { tutorialActive } from '../../test-levels/requested';
import { TransferDraftList } from './TransferDraftList';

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
type Row = ReturnType<typeof stationTimetable>['rows'][number];

function LogHead({ stamps, tracks }: { stamps: boolean; tracks: boolean }) {
  const headings = [
    ...LOG_HEADINGS.slice(0, -1),
    ...(tracks ? ['Gleis'] : []),
    ...(stamps ? ['Stempel'] : []),
  ];
  return (
    <thead>
      <tr>
        {headings.map((title) => (
          <th key={title} scope="col">
            {title}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function LogRow({
  row,
  next,
  state,
  command,
}: { row: Row; next: boolean } & Props) {
  if (row.kind === 'planned')
    return (
      <PlannedRow
        train={row.train}
        state={state}
        command={command}
        next={next}
      />
    );
  if (row.kind === 'waiting')
    return (
      <WaitingRow
        state={state}
        command={command}
        next={next}
        waiting={row.waiting}
        canPrecede={row.canPrecede}
      />
    );
  return (
    <EntryRow
      state={state}
      command={command}
      next={next}
      entry={row.entry}
      waiting={row.waiting}
      canPrecede={row.canPrecede}
    />
  );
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
  const state = props.state;
  const { rows, stamps, guide } = stationTimetable(state, tutorialActive());
  const next = rows.findIndex((r) => r.at >= props.state.time);
  const body = useScrollToNext(rows);
  return (
    <section className="train-log" aria-label="Zugmeldebuch">
      <h3>Zugmeldebuch</h3>
      {guide && <p className="subtle">{guide.note}</p>}
      <TransferDraftList state={props.state} open={props.openDraft} />
      {rows.length ? (
        <table
          data-guide-area={guide?.area}
          aria-label={`Fahrplan ${props.state.network.stations?.[0]?.name ?? ''}`}
        >
          <LogHead stamps={stamps} tracks={runFeatures(state).tracks} />
          <tbody ref={body}>
            {rows.map((r, i) => (
              <LogRow key={r.key} row={r} next={i === next} {...props} />
            ))}
          </tbody>
        </table>
      ) : (
        <p className="subtle">Keine Zugfahrten geplant.</p>
      )}
    </section>
  );
}
