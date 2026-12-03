import type { Command, GameState, TimetableEntry } from '../../shared/types';
import type { WaitingTrain } from '../../simulation/dispatching';
import type { PlannedTrain } from '../../simulation/timetable-preview';
import {
  arrivalDelay,
  departureDelay,
  stampable,
} from '../../simulation/timetable';
import { trainLabel } from '../../simulation/train-numbers';
import { trainCategories } from '../../simulation/train-categories';
import { clockMinutes } from '../app/derive';
import { serviceLines } from '../../simulation/train-services';

const HALF_HOUR = 1800;
export const LOG_HEADINGS = [
  'Zug',
  'Gattung',
  'Soll an',
  'Ist an',
  'Soll ab',
  'Ist ab',
  'Lage',
  'Stempel',
];

export const time = (value: number | null) =>
  value === null ? '—' : clockMinutes(value);

export function inCurrentSlot(now: number, value: number | null) {
  if (value === null) return false;
  const start = Math.floor(now / HALF_HOUR) * HALF_HOUR;
  return value >= start && value < start + HALF_HOUR;
}

function delayMinutes(entry: TimetableEntry, now: number) {
  const delay = Math.max(
    arrivalDelay(entry, now) ?? 0,
    departureDelay(entry, now) ?? 0,
  );
  return Math.floor(delay / 60);
}

function lage(entry: TimetableEntry, now: number, waiting?: WaitingTrain) {
  if (waiting?.preferred) return 'vorgelassen';
  const late = delayMinutes(entry, now);
  if (waiting) return late ? `wartet · +${late} min` : 'wartet';
  return late ? `+${late} min` : 'pünktlich';
}

export function Stamp({ at }: { at: number | null }) {
  return at === null ? (
    <span className="log-stamp open">offen</span>
  ) : (
    <span className="log-stamp done">✓ {clockMinutes(at)}</span>
  );
}

function CategoryCell({ category }: { category: TimetableEntry['category'] }) {
  return <td title={trainCategories[category].name}>{category}</td>;
}

type EntryProps = {
  state: GameState;
  entry: TimetableEntry;
  waiting?: WaitingTrain;
  canPrecede: boolean;
  command: (c: Command) => void;
};

function PrecedeButton({
  waiting,
  command,
}: Pick<EntryProps, 'waiting' | 'command'>) {
  return (
    <button
      className="secondary"
      aria-label={`${waiting!.label} vorlassen`}
      onClick={() =>
        command({ type: 'givePrecedence', service: waiting!.service })
      }
    >
      Vorlassen
    </button>
  );
}

function rowInfo(
  state: GameState,
  entry: TimetableEntry,
  waiting?: WaitingTrain,
) {
  const slot =
    entry.plannedArrival ?? entry.plannedDeparture ?? entry.departure;
  return {
    className: inCurrentSlot(state.time, slot) ? 'current-slot' : undefined,
    title: waiting
      ? state[waiting.service]?.waitReason || 'Bereit zur Einfahrt'
      : undefined,
  };
}

function EntryStamp({
  state,
  entry,
  command,
}: Pick<EntryProps, 'state' | 'entry' | 'command'>) {
  if (entry.stamped !== null || !stampable(state, entry))
    return <Stamp at={entry.stamped} />;
  return (
    <button
      className="secondary stamp-button"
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
  );
}

export function EntryRow(props: EntryProps) {
  const { state, entry, waiting, canPrecede, command } = props;
  return (
    <tr {...rowInfo(state, entry, waiting)}>
      <th scope="row">{entry.number}</th>
      <CategoryCell category={entry.category} />
      <td>{time(entry.plannedArrival)}</td>
      <td>{time(entry.arrival)}</td>
      <td>{time(entry.plannedDeparture)}</td>
      <td>{time(entry.departure)}</td>
      <td>{lage(entry, state.time, waiting)}</td>
      <td>
        {canPrecede ? (
          <PrecedeButton waiting={waiting} command={command} />
        ) : (
          <EntryStamp state={state} entry={entry} command={command} />
        )}
      </td>
    </tr>
  );
}

export function PlannedRow({
  train,
  now,
}: {
  train: PlannedTrain;
  now: number;
}) {
  const current = inCurrentSlot(now, train.plannedArrival);
  return (
    <tr
      className={`planned-row ${current ? 'current-slot' : ''}`}
      title={`nach ${train.to}`}
    >
      <th scope="row">{train.number}</th>
      <CategoryCell category={train.category} />
      <td>{time(train.plannedArrival)}</td>
      <td>—</td>
      <td>{time(train.plannedDeparture)}</td>
      <td>—</td>
      <td>geplant</td>
      <td>
        <Stamp at={null} />
      </td>
    </tr>
  );
}

export function WaitingRow({
  state,
  waiting,
  canPrecede,
  command,
}: Omit<EntryProps, 'entry'> & { waiting: WaitingTrain }) {
  const category = serviceLines[waiting.service].category;
  return (
    <tr
      {...rowInfo(
        state,
        { plannedArrival: waiting.planned } as TimetableEntry,
        waiting,
      )}
    >
      <th scope="row">—</th>
      <CategoryCell category={category} />
      <td>{time(waiting.planned)}</td>
      <td>—</td>
      <td>—</td>
      <td>—</td>
      <td>{waiting.preferred ? 'vorgelassen' : 'wartet'}</td>
      <td>
        <StampOrPrecede {...{ waiting, canPrecede, command }} at={null} />
      </td>
    </tr>
  );
}

function StampOrPrecede({
  waiting,
  canPrecede,
  command,
  at,
}: Pick<EntryProps, 'waiting' | 'canPrecede' | 'command'> & {
  at: number | null;
}) {
  return canPrecede ? (
    <PrecedeButton waiting={waiting} command={command} />
  ) : (
    <Stamp at={at} />
  );
}
