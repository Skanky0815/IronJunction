import type { ForestRun, RegionalTrain } from '../../shared/regional-train';
import type { GameState } from '../../shared/types';
import { clock } from '../app/derive';
import './regional-preview.css';

function row(label: string, planned: number, actual?: number) {
  return (
    <tr>
      <th>{label}</th>
      <td>{clock(planned)}</td>
      <td>{actual === undefined ? '—' : clock(actual)}</td>
    </tr>
  );
}

function status(s: GameState, run: ForestRun) {
  const { arrived, transfer, deadline } = run.feeder;
  const first = run.calls[0];
  const ready = arrived === undefined ? Infinity : arrived + transfer;
  if (first.departed !== undefined)
    return ready <= first.departed
      ? 'Anschluss erreicht'
      : 'Anschluss verpasst';
  if (s.time >= ready) return 'Umstieg möglich';
  if (s.time >= deadline) return 'Wartefrist abgelaufen';
  if (arrived !== undefined) return 'Reisende steigen um';
  if (s.time >= first.departure!) return 'Waldbahn wartet auf die Talbahn';
  return 'Anschluss nach Kleinwalde';
}

function Formation({ s, run }: { s: GameState; run: ForestRun }) {
  const cars = s.linked!.plans![run.consist];
  const length = cars.reduce((n, v) => n + v.length, 0);
  return (
    <details>
      <summary>Waldbahn · {length.toLocaleString('de-DE')} m</summary>
      {cars.map((v) => (
        <div key={v.id}>{v.model}</div>
      ))}
    </details>
  );
}

function ValleyRows({ train }: { train: RegionalTrain }) {
  const [w, f] = train.calls;
  return (
    <>
      {row('Westhafen ab', w.departure!, w.departed)}
      {row('Falkenried ab', f.departure!, f.departed)}
    </>
  );
}

function Times({ run }: { run: ForestRun }) {
  const [first, turn, last] = run.calls;
  const feeder = run.feeder;
  return (
    <table>
      <thead>
        <tr>
          <th>Zug · Halt</th>
          <th>Soll</th>
          <th>Ist</th>
        </tr>
      </thead>
      <tbody>
        {run.through && <ValleyRows train={run.through} />}
        {row('P ' + run.number + ' · L2 an', first.arrival!, first.arrived)}
        {row('P ' + feeder.number + ' · L1 an', feeder.arrival, feeder.arrived)}
        {row('P ' + run.number + ' · L2 ab', first.departure!, first.departed)}
        {row('Kleinwalde an', turn.arrival!, turn.arrived)}
        {row('Kleinwalde ab', turn.departure!, turn.departed)}
        {row('Lindenau an', last.arrival!, last.arrived)}
      </tbody>
    </table>
  );
}

function blockStatus(train: RegionalTrain) {
  if (train.releasedAt !== undefined)
    return 'frei seit ' + clock(train.releasedAt);
  if (train.waiting) return train.waiting;
  if (train.reservedAt !== undefined) return 'belegt durch P ' + train.number;
  return 'frei';
}

export function ForestPreview({ state }: { state: GameState }) {
  const trip = state.linked?.forestRun;
  if (!trip) return null;
  const train = state.linked?.regional?.train;
  return (
    <details className="express-preview" open>
      <summary>
        P {trip.number} / P {trip.returnNumber} · {trip.phase}
      </summary>
      <strong>Lindenau · {status(state, trip)}</strong>
      {trip.through && (
        <div>P 803 ab Westhafen · weiter als P {trip.feeder.number}</div>
      )}
      <Times run={trip} />
      <div>
        Umstieg {trip.feeder.transfer} s · Warten bis{' '}
        {clock(trip.feeder.deadline)}
      </div>
      {train && <div>Strecke · {blockStatus(train)}</div>}
      <Formation s={state} run={trip} />
      <a href="?testebene=region-talbahn">Durchgehende Fahrt ab Westhafen</a>
      <nav>
        <a href="?testebene=region-waldbahn">Planmäßig</a>
        <a href="?testebene=region-waldbahn-spaet">Verspätet</a>
        <a href="?testebene=region-waldbahn-verpasst">Verpasst</a>
        <a href="?testebene=region-waldbahn-wende">Wende</a>
      </nav>
    </details>
  );
}
