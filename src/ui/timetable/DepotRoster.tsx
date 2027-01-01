import { operatingRegion } from '../../levels/regions';
import { TURNAROUND, BRAKE_TEST } from '../../simulation/line-engine';
import type { GameState } from '../../shared/types';
import { depotPlan, type DepotRow } from '../../simulation/depot-plan';
import { clockMinutes } from '../app/derive';

const names = {
  passenger: 'Reisezug',
  goods: 'Güterzug',
  yard: 'Rangieren',
  reserve: 'Reserve',
};
const headings = [
  'Standort',
  'Reise',
  'Güter',
  'Rangier',
  'Reserve',
  'Soll',
  'Dienste',
  'Kohle (kg)',
  'Wasser (l)',
];
function DutyHead() {
  return (
    <thead>
      <tr>
        {['Lok', 'Einsatz', 'Aufgabe', 'Abfahrt', 'Weg', 'Dienste'].map((h) => (
          <th key={h}>{h}</th>
        ))}
      </tr>
    </thead>
  );
}
function Breakdown({ row }: { row: DepotRow }) {
  return (
    <details>
      <summary>
        {row.home} · {row.duties.length} Loks
      </summary>
      <table aria-label={'Dienste ' + row.home}>
        <DutyHead />
        <tbody>
          {row.duties.map((d, i) => (
            <tr key={i}>
              <th scope="row">{d.model}</th>
              <td>{names[d.role]}</td>
              <td>{d.task}</td>
              <td>{d.times?.map(clockMinutes).join(' · ') ?? '–'}</td>
              <td>{d.meters / 1000} km</td>
              <td>{d.services || '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function SummaryHead() {
  return (
    <thead>
      <tr>
        {headings.map((h) => (
          <th key={h}>{h}</th>
        ))}
      </tr>
    </thead>
  );
}
function Totals({ rows }: { rows: DepotRow[] }) {
  return (
    <div className="depot-scroll">
      <table aria-label="Lokbedarf je Bw">
        <SummaryHead />
        <tbody>
          {rows.map((r) => (
            <tr
              className={r.external ? 'external-depot' : undefined}
              key={r.home}
            >
              <th scope="row">{r.home}</th>
              <td>{r.passenger}</td>
              <td>{r.goods}</td>
              <td>{r.yard}</td>
              <td>{r.reserve}</td>
              <td>
                <b>{r.duties.length}</b>
              </td>
              <td>{r.services}</td>
              <td>{r.fuel}</td>
              <td>{r.water}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Assumptions({ state }: { state: GameState }) {
  const r = operatingRegion(state);
  const { hub, collectionWindow, wait } = r.distribution;
  return (
    <details>
      <summary>Grundlagen der Planung</summary>
      <p>
        {r.places[hub].name} bündelt Dg-Ankünfte innerhalb von{' '}
        {collectionWindow / 60} Minuten. Eine Übergabe kann mehrere Orte entlang
        ihrer Strecke bedienen. Für das Absetzen einer Wagengruppe sind je
        Zwischenhalt {wait / 60} Minuten vorgesehen.
      </p>
      <p>
        Für Güterloks zählen Hin- und Rückweg, {TURNAROUND / 60} Minuten Wende
        und {BRAKE_TEST / 60} Minuten Bremsprobe. Die Reserve richtet sich nach
        der Zahl der Loks in der jeweiligen Einsatzgruppe. Wartung und Auffüllen
        liegen in Einsatzpausen. Die Planung bucht keine Vorräte ab.
      </p>
    </details>
  );
}
export function DepotRoster({ state }: { state: GameState }) {
  const rows = depotPlan(state);
  const count = (external: boolean) =>
    rows.reduce(
      (n, r) => n + (r.external === external ? r.duties.length : 0),
      0,
    );
  return (
    <details className="passenger-roster depot-roster">
      <summary>
        Lokbedarf je Bw · {count(false)} Loks im Bezirk · {count(true)} in den
        Nachbarbezirken
      </summary>
      <Totals rows={rows} />
      <p>
        Planbedarf einschließlich Reserve. Dienste sind Wartungs- und
        Versorgungspausen während des Tages. Ein Stern markiert geschätzte
        Übergaben vor Ankunft des Dg.
      </p>
      {rows.map((r) => (
        <Breakdown key={r.home} row={r} />
      ))}
      <Assumptions state={state} />
    </details>
  );
}
