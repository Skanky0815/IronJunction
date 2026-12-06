import { useState } from 'react';
import { FleetPortrait } from './FleetPortrait';
import {
  fleetCounts,
  fleetEntries,
  type FleetEntry,
  type FleetGroup,
} from './fleet-data';

const GROUPS: [FleetGroup, string][] = [
  ['locomotives', 'Lokomotiven'],
  ['coaches', 'Reisezugwagen'],
  ['goods', 'Güterwagen'],
];

function VariantPicker({
  entry,
  index,
  onChange,
}: {
  entry: FleetEntry;
  index: number;
  onChange: (value: number) => void;
}) {
  if (entry.variants.length < 2) return null;
  return (
    <label className="landing-fleet-variant">
      Bauart
      <select
        value={index}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`Bauart · ${entry.title}`}
      >
        {entry.variants.map((v, i) => (
          <option key={v.model} value={i}>
            {v.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function FleetCard({ entry }: { entry: FleetEntry }) {
  const [index, setIndex] = useState(0);
  return (
    <article className="landing-fleet-card">
      <FleetPortrait vehicle={entry.variants[index]} />
      <div className="landing-fleet-description">
        <h3>{entry.title}</h3>
        <p>{entry.subtitle}</p>
      </div>
      <VariantPicker entry={entry} index={index} onChange={setIndex} />
    </article>
  );
}

function FleetHeading() {
  return (
    <div className="landing-section-heading">
      <p className="landing-kicker">AKTUELLER FAHRZEUGBESTAND</p>
      <h2 id="fleet-title">
        Lokomotiven
        <br />
        <em>und Wagen.</em>
      </h2>
      <p>
        Aktuell verfügbar: {fleetCounts.locomotives} Dampfloks und{' '}
        {fleetCounts.wagons} Wagenbauarten. Entdecke die vorhandenen Fahrzeuge
        mit ihren Ansichten aus dem Spielkatalog. Bei den Wagenfamilien kannst
        du die Bauart wechseln.
      </p>
    </div>
  );
}

function FleetFilters({
  group,
  onChange,
}: {
  group: FleetGroup;
  onChange: (group: FleetGroup) => void;
}) {
  return (
    <div
      className="landing-fleet-filters"
      role="group"
      aria-label="Fahrzeuggruppe"
    >
      {GROUPS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={group === id}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Fleet() {
  const [group, setGroup] = useState<FleetGroup>('locomotives');
  return (
    <section
      id="fuhrpark"
      className="landing-fleet landing-width"
      aria-labelledby="fleet-title"
    >
      <FleetHeading />
      <FleetFilters group={group} onChange={setGroup} />
      <div className="landing-fleet-grid">
        {fleetEntries
          .filter((entry) => entry.group === group)
          .map((entry) => (
            <FleetCard key={entry.id} entry={entry} />
          ))}
      </div>
      <p className="landing-fleet-note">
        Alle abgebildeten Bauarten sind im Spiel vorhanden. Technische Daten,
        Kaufpreis und Unterhalt findest du im Fahrzeugkatalog.
      </p>
    </section>
  );
}
