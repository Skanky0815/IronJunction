import { NEIGHBOURS } from '../../levels/network/rail-network';
import type { RegionalTrain } from '../../shared/regional-train';
import './regional-preview.css';

function time(value?: number) {
  if (value === undefined) return '—';
  return new Date(Math.floor(value) * 1000).toISOString().slice(11, 19);
}

function deviation(plan: number, actual?: number) {
  if (actual === undefined) return '';
  const d = Math.floor(actual) - Math.floor(plan);
  if (!d) return '±0';
  return (
    (d < 0 ? '−' : '+') +
    Math.floor(Math.abs(d) / 60) +
    ':' +
    String(Math.abs(d) % 60).padStart(2, '0')
  );
}

function stationName(id: string) {
  return NEIGHBOURS[id]?.name ?? id;
}

function stopRows(train: RegionalTrain) {
  return train.calls.flatMap((c, i) =>
    [
      { label: 'an', plan: c.arrival, actual: c.arrived },
      { label: 'ab', plan: c.departure, actual: c.departed },
    ].map(({ label, plan, actual }, j) =>
      plan === undefined ? null : (
        <tr
          key={c.station + label}
          className={train.section === 2 * i + j ? 'current' : undefined}
        >
          <th>
            {j && i ? '' : stationName(c.station)}{' '}
            {j && i ? c.track?.toUpperCase() : ''}
          </th>
          <td>{label}</td>
          <td>{time(plan)}</td>
          <td>{time(actual)}</td>
          <td>{deviation(plan, actual)}</td>
        </tr>
      ),
    ),
  );
}

function Stops({ train }: { train: RegionalTrain }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Betriebsstelle</th>
          <th></th>
          <th>Soll</th>
          <th>Ist</th>
          <th>± min</th>
        </tr>
      </thead>
      <tbody>{stopRows(train)}</tbody>
    </table>
  );
}

function status(train: RegionalTrain) {
  const i = Math.floor(train.section / 2);
  const name = stationName(train.calls[i].station);
  if (i === train.calls.length - 1) return 'Angekommen in ' + name;
  if (train.section % 2)
    return name + ' → ' + stationName(train.calls[i + 1].station);
  return train.waiting
    ? 'Halt in ' + name + ' · ' + train.waiting
    : 'Halt in ' + name;
}

function Formation({ train }: { train: RegionalTrain }) {
  return (
    <details>
      <summary>Garnitur · {train.vehicles.length} Fahrzeuge</summary>
      {train.models?.map((model, i) => (
        <div key={train.vehicles[i]}>{model}</div>
      )) ?? train.vehicles.join(' · ')}
    </details>
  );
}

export function RegionalPreview({ train }: { train: RegionalTrain }) {
  return (
    <details className="express-preview" open>
      <summary>
        D {train.number} · {status(train)}
      </summary>
      <Stops train={train} />
      <div>
        Strecke Westhafen – Rosenburg ·{' '}
        {train.releasedAt !== undefined
          ? 'frei seit ' + time(train.releasedAt)
          : train.reservedAt !== undefined
            ? 'belegt'
            : 'frei'}
      </div>
      <Formation train={train} />
      <nav>
        <a href="?testebene=region-d-ost">Ostwärts</a>
        <a href="?testebene=region-d-west">Westwärts</a>
        <a href="?testebene=region-d-belegt">R1 belegt</a>
      </nav>
      <nav>
        <a href="?testebene=region-bezirk-west">Nach Westmark</a>
        <a href="?testebene=region-bezirk-ost">Nach Ostheide</a>
      </nav>
    </details>
  );
}
