import type { GameState, TimetableEntry } from '../../shared/types';
import { trainLabel } from '../../simulation/train-numbers';
import { arrivalDelay, departureDelay } from '../../simulation/timetable';
import { clockMinutes } from '../app/derive';

const time = (value: number | null) =>
  value === null ? '—' : clockMinutes(value);

function delayText(entry: TimetableEntry, now: number) {
  const delay = Math.max(
    arrivalDelay(entry, now) ?? 0,
    departureDelay(entry, now) ?? 0,
  );
  return delay >= 60 ? `+${Math.floor(delay / 60)} min` : 'pünktlich';
}

function LogRow({ entry, now }: { entry: TimetableEntry; now: number }) {
  return (
    <tr>
      <th scope="row">{trainLabel(entry)}</th>
      <td>{time(entry.plannedArrival)}</td>
      <td>{time(entry.arrival)}</td>
      <td>{time(entry.plannedDeparture)}</td>
      <td>{time(entry.departure)}</td>
      <td>{delayText(entry, now)}</td>
    </tr>
  );
}

function LogHead() {
  return (
    <thead>
      <tr>
        {['Zug', 'Soll an', 'Ist an', 'Soll ab', 'Ist ab', 'Lage'].map(
          (title) => (
            <th key={title} scope="col">
              {title}
            </th>
          ),
        )}
      </tr>
    </thead>
  );
}

export function TrainLog({ state }: { state: GameState }) {
  const entries = state.timetable.entries.slice(-6).reverse();
  return (
    <section className="train-log" aria-label="Zugmeldebuch">
      <h3>Zugmeldebuch</h3>
      {entries.length === 0 ? (
        <p className="subtle">Noch keine Zugfahrten.</p>
      ) : (
        <table>
          <LogHead />
          <tbody>
            {entries.map((entry) => (
              <LogRow
                key={`${entry.number}-${entry.plannedArrival ?? entry.departure ?? 'x'}`}
                entry={entry}
                now={state.time}
              />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
