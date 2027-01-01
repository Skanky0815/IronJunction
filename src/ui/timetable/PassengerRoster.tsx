import { operatingRegion } from '../../levels/regions';
import {
  passengerPlan,
  type PassengerDuty,
} from '../../simulation/passenger-plan';
import { clockMinutes } from '../app/derive';

function turn(d: PassengerDuty, index: number) {
  const before = d.runs[index - 1].path.calls.at(-1)!.arrival!;
  return clockMinutes(before) + '–' + clockMinutes(d.runs[index].path.slot);
}

function Duty({ d }: { d: PassengerDuty }) {
  const { runs, engine, stops } = d;
  return (
    <tr>
      <th scope="row">{engine.number}</th>
      <td>
        {runs[0].path.category} {runs.map((r) => r.path.number).join(' · ')}
        <small>
          {clockMinutes(runs[0].path.slot)}–
          {clockMinutes(runs.at(-1)!.path.calls.at(-1)!.arrival!)}
        </small>
      </td>
      <td>{d.km} km</td>
      <td>{d.fuel} kg</td>
      <td>{d.water} l</td>
      <td>
        {stops.length
          ? stops.map(({ index, reasons }) => (
              <div key={index}>
                {turn(d, index)} · {reasons.join(', ')}
              </div>
            ))
          : '–'}
      </td>
    </tr>
  );
}

const headings = [
  'Lok',
  'Zugfolge',
  'Weg',
  'Kohle',
  'Wasser',
  'Dienstpause am Startort',
];

function Station({ home, duties }: { home: string; duties: PassengerDuty[] }) {
  const coal = duties.reduce((sum, d) => sum + d.fuel, 0);
  const water = duties.reduce((sum, d) => sum + d.water, 0);
  return (
    <details>
      <summary>
        {home} · {duties.length} {duties.length === 1 ? 'Lok' : 'Loks'} · {coal}{' '}
        kg Kohle · {water} l Wasser
      </summary>
      <table aria-label={'Lokbedarf ' + home}>
        <thead>
          <tr>
            {headings.map((title) => (
              <th key={title}>{title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {duties.map((d) => (
            <Duty key={d.engine.id} d={d} />
          ))}
        </tbody>
      </table>
    </details>
  );
}

export function PassengerRoster({
  state,
}: {
  state: import('../../shared/types').GameState;
}) {
  const duties = passengerPlan(state.time, operatingRegion(state));
  const homes = [...new Set(duties.map((d) => d.home))];
  return (
    <details className="passenger-roster">
      <summary>Lokbedarf im Reiseverkehr · {duties.length} Umläufe</summary>
      <p>
        Planwerte ab vollem Vorrat und frischer Wartung, ohne Rangieren und
        Reserve. Die Pausen zeigen, wann vor dem nächsten Zugpaar Wartung oder
        Auffüllen nötig wird. Die Planung bucht keine Vorräte ab.
      </p>
      {homes.map((home) => (
        <Station
          key={home}
          home={home}
          duties={duties.filter((d) => d.home === home)}
        />
      ))}
    </details>
  );
}
