import { runFeatures } from '../../simulation/operating-runs';
import type { Command, GameState, TimetableEntry } from '../../shared/types';
import type { WaitingTrain } from '../../simulation/dispatching';
import type { ScheduledStop } from '../../simulation/station-timetable';
import { arrivalDelay, departureDelay } from '../../simulation/timetable';
import { EntryStamp } from './train-log-stamp';
import { trainCategories } from '../../simulation/train-categories';
import { clockMinutes } from '../app/derive';
import { lineFor } from '../../simulation/train-services';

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

function lageText(late: number, waiting?: WaitingTrain) {
  if (waiting) return late ? `wartet · +${late} Min.` : 'wartet';
  return late ? `+${late} Min.` : 'pünktlich';
}

function Lage({
  entry,
  now,
  waiting,
}: {
  entry: TimetableEntry;
  now: number;
  waiting?: WaitingTrain;
}) {
  if (waiting?.preferred) return <td>vorgelassen</td>;
  const late = delayMinutes(entry, now);
  return (
    <td className={late ? 'late' : undefined}>{lageText(late, waiting)}</td>
  );
}

export function ActualCell({
  at,
  delay,
}: {
  at: number | null;
  delay: number | null;
}) {
  const late = at === null ? 0 : Math.floor((delay ?? 0) / 60);
  if (!late) return <td>{time(at)}</td>;
  return (
    <td className="late">
      {time(at)} <small>+{late} Min.</small>
    </td>
  );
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
  next?: boolean;
  command: (c: Command) => void;
};

const rowClass = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ') || undefined;

function PrecedeButton({
  waiting,
  command,
}: Pick<EntryProps, 'waiting' | 'command'>) {
  return (
    <button
      className="secondary compact"
      aria-label={`${waiting!.label} vorlassen`}
      onClick={() =>
        command({
          type: 'givePrecedence',
          service: waiting!.service,
          runId: waiting!.runId,
        })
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
  next?: boolean,
) {
  const slot =
    entry.plannedArrival ?? entry.plannedDeparture ?? entry.departure;
  return {
    className: rowClass(
      inCurrentSlot(state.time, slot) && 'current-slot',
      next && 'next-train',
    ),
    title: waiting
      ? state[waiting.service]?.waitReason || 'Bereit zur Einfahrt'
      : undefined,
  };
}

export function EntryRow(props: EntryProps) {
  const { state, entry, waiting, canPrecede, command } = props;
  return (
    <tr {...rowInfo(state, entry, waiting, props.next)}>
      <th scope="row">{entry.number}</th>
      <CategoryCell category={entry.category} />
      <td>{time(entry.plannedArrival)}</td>
      <ActualCell at={entry.arrival} delay={arrivalDelay(entry, state.time)} />
      <td>{time(entry.plannedDeparture)}</td>
      <ActualCell
        at={entry.departure}
        delay={departureDelay(entry, state.time)}
      />
      <Lage entry={entry} now={state.time} waiting={waiting} />
      {runFeatures(state).slots && <td>—</td>}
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

function scheduleTime(actual: number | undefined, planned: number | null) {
  return (
    <ActualCell
      at={actual ?? null}
      delay={actual !== undefined && planned !== null ? actual - planned : null}
    />
  );
}

type PlannedProps = Pick<EntryProps, 'state' | 'command' | 'next'> & {
  train: ScheduledStop;
};

function ServiceCell({ train }: { train: ScheduledStop }) {
  if (!train.track && train.category)
    return <CategoryCell category={train.category} />;
  return (
    <td>
      {train.category} <small>{train.route}</small>
    </td>
  );
}

function PlannedStamp({ train, state, command }: PlannedProps) {
  return (
    <>
      {train.track && <td>{train.track}</td>}
      {(!train.track || runFeatures(state).slots) && (
        <td>
          {train.entry ? (
            <EntryStamp state={state} entry={train.entry} command={command} />
          ) : (
            <Stamp at={null} />
          )}
        </td>
      )}
    </>
  );
}
export function PlannedRow({ train, state, command, next }: PlannedProps) {
  const now = state.time;
  const current =
    inCurrentSlot(now, train.plannedArrival ?? train.plannedDeparture) &&
    'current-slot';
  const className = rowClass(
    !train.status && 'planned-row',
    current,
    next && 'next-train',
  );
  return (
    <tr className={className} title={train.route}>
      <th scope="row">{train.number}</th>
      <ServiceCell train={train} />
      <td>{time(train.plannedArrival)}</td>
      {scheduleTime(train.arrival, train.plannedArrival)}
      <td>{time(train.plannedDeparture)}</td>
      {scheduleTime(train.departure, train.plannedDeparture)}
      <td className="train-status">{train.status ?? 'geplant'}</td>
      <PlannedStamp train={train} state={state} command={command} />
    </tr>
  );
}

export function WaitingRow({
  state,
  waiting,
  canPrecede,
  command,
  next,
}: Omit<EntryProps, 'entry'> & { waiting: WaitingTrain }) {
  const category = lineFor(state, waiting.service).category;
  const entry = { plannedArrival: waiting.planned } as TimetableEntry;
  return (
    <tr {...rowInfo(state, entry, waiting, next)}>
      <th scope="row">{waiting.number || '—'}</th>
      <CategoryCell category={category} />
      <td>{time(waiting.planned)}</td>
      <td>—</td>
      <td>—</td>
      <td>—</td>
      <td>{waiting.preferred ? 'vorgelassen' : 'wartet'}</td>
      {runFeatures(state).slots && <td>—</td>}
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
