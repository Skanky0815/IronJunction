import type { District, PlannedLeg } from '../../shared/district';
import { serviceLines } from '../../simulation/train-services';
import { clockMinutes } from '../app/derive';

function show(at?: number) {
  return at === undefined ? '–' : clockMinutes(at);
}
function Leg({ d, leg }: { d: District; leg: PlannedLeg }) {
  const guide = 'label' in leg;
  const label = guide
    ? leg.label
    : serviceLines[leg.service].category + ' ' + leg.number;
  const journey = guide
    ? undefined
    : d.journeys.find(
        (j) => j.service === leg.service && j.number === leg.number,
      );
  const departed = guide && leg.start ? d.branch.departure : journey?.departed;
  const arrived = guide && leg.end ? d.branch.arrival : journey?.arrived;
  const status = arrived
    ? 'angekommen'
    : departed
      ? 'abgefahren'
      : guide
        ? 'Richtzeit'
        : 'geplant';
  return (
    <tr className={!departed && !arrived ? 'planned-row' : undefined}>
      <th scope="row">{label}</th>
      <td>
        {leg.from} → {leg.to}
      </td>
      <td>{show(leg.start)}</td>
      <td>{show(departed)}</td>
      <td>{show(leg.end)}</td>
      <td>{show(arrived)}</td>
      <td>{status}</td>
    </tr>
  );
}

export function DistrictTimetable({ district }: { district: District }) {
  return (
    <section className="train-log" aria-label="Zugläufe im Netz">
      <h3>Zugläufe im Netz</h3>
      <table>
        <thead>
          <tr>
            {[
              'Zug',
              'Strecke',
              'Soll ab',
              'Ist ab',
              'Soll an',
              'Ist an',
              'Lage',
            ].map((title) => (
              <th key={title} scope="col">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {district.plan.map((leg, i) => (
            <Leg key={i} d={district} leg={leg} />
          ))}
        </tbody>
      </table>
    </section>
  );
}
