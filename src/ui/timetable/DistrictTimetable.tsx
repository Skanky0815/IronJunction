import { networkTrains } from '../../simulation/network-calls';
import type { GameState } from '../../shared/types';
import {
  stationTimetable,
  type ScheduledStop,
} from '../../simulation/station-timetable';
import { clockMinutes } from '../app/derive';
function show(at?: number | null) {
  return at == null ? '–' : clockMinutes(at);
}
function Leg({ train: t }: { train: ScheduledStop }) {
  return (
    <tr>
      <th scope="row">
        {t.category} {t.number}
      </th>
      <td>{t.route}</td>
      <td>{show(t.plannedArrival)}</td>
      <td>{show(t.arrival)}</td>
      <td>{show(t.plannedDeparture)}</td>
      <td>{show(t.departure)}</td>
      <td>{t.status ?? 'geplant'}</td>
    </tr>
  );
}
type Row = ReturnType<typeof stationTimetable>['rows'][number];
function localRow(state: GameState, row: Row): ScheduledStop | undefined {
  if (row.kind === 'planned') return row.train;
  if (row.kind !== 'entry') return;
  const e = row.entry;
  return {
    ...e,
    route: state.network.stations?.[0]?.name ?? '',
    arrival: e.arrival ?? undefined,
    departure: e.departure ?? undefined,
    status:
      e.departure !== null
        ? 'abgefahren'
        : e.arrival !== null
          ? 'angekommen'
          : 'angemeldet',
  };
}

function NetworkTable({ state }: { state: GameState }) {
  return (
    <table>
      <NetworkHead />
      <tbody>
        {networkTrains(state).map(
          ({ category, number, calls, slot, route }) => (
            <tr key={JSON.stringify([category, number, slot, route])}>
              <th scope="row">
                {category} {number}
              </th>
              <td>{calls.map(callLabel).join(' → ')}</td>
              <td>{show(calls[0].departure)}</td>
              <td>{show(calls.at(-1)!.arrival)}</td>
            </tr>
          ),
        )}
      </tbody>
    </table>
  );
}
export function DistrictTimetable({ state }: { state: GameState }) {
  return (
    <section className="train-log" aria-label="Zugläufe im Netz">
      <h3>Zugläufe im Netz</h3>
      <NetworkTable state={state} />
      <h3>Örtliche Fahrten · {state.network.stations?.[0]?.name}</h3>
      <table>
        <Head />
        <tbody>
          {stationTimetable(state).rows.map((row) => {
            const train = localRow(state, row);
            return train && <Leg key={row.key} train={train} />;
          })}
        </tbody>
      </table>
    </section>
  );
}
function Head() {
  return (
    <thead>
      <tr>
        {[
          'Zug',
          'Strecke',
          'Soll an',
          'Ist an',
          'Soll ab',
          'Ist ab',
          'Lage',
        ].map((title) => (
          <th key={title} scope="col">
            {title}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function NetworkHead() {
  return (
    <thead>
      <tr>
        <th scope="col">Zug</th>
        <th scope="col">Laufweg mit Planzeiten</th>
        <th scope="col">Soll ab</th>
        <th scope="col">Soll an</th>
      </tr>
    </thead>
  );
}
function callLabel(
  c: ReturnType<typeof networkTrains>[number]['calls'][number],
) {
  const time = c.departure ?? c.arrival;
  return time === null ? c.name : c.name + ' ' + show(time);
}
