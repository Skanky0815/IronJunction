import { GoodsBadge } from '../common/WagonGoods';
import { wagonGoods } from '../common/wagon-goods';
import { railways } from '../../shared/railways';
import { RailwayEmblem } from '../common/RailwayEmblem';
import { useState } from 'react';
import { FleetPortrait } from './FleetPortrait';
import { VariantButtons } from '../common/VariantButtons';
import { fleetEntries, type FleetEntry, type FleetGroup } from './fleet-data';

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
    <VariantButtons
      className="landing-fleet-variant"
      label={`Variante · ${entry.title}`}
      labels={entry.variants.map((v) => v.label)}
      value={index}
      onChange={onChange}
    />
  );
}

const displayFacts = new Set([
  'Gebaut ab',
  'Länge über Puffer',
  'Leistung',
  'Eigengewicht',
  'Höchstgeschwindigkeit',
]);

type FleetVehicle = { vehicle: FleetEntry['variants'][number] };

function FleetRailways({ vehicle }: FleetVehicle) {
  const names = vehicle.suppliers.map((id) => railways[id]).join(', ');
  return (
    <div className="landing-fleet-railways">
      <dt>{vehicle.purchasable ? 'Erhältlich bei' : 'Bahnverwaltung'}</dt>
      <dd>
        <span className="landing-fleet-names">{names}</span>
        {vehicle.suppliers.map((id) => (
          <span
            key={id}
            data-railway={id}
            aria-hidden="true"
            title={railways[id]}
          >
            <RailwayEmblem region={id} />
          </span>
        ))}
      </dd>
    </div>
  );
}

function FleetGoods({ vehicle }: FleetVehicle) {
  const goods = wagonGoods(vehicle.model);
  if (!goods.length) return null;
  const preview = goods.some((g) => g.commodity === 'Bier');
  return (
    <div className="landing-fleet-goods">
      <dt>{preview ? 'Vorschau' : 'Waren im Spiel'}</dt>
      <dd>
        {goods.map(({ commodity }) => (
          <GoodsBadge
            key={commodity}
            id={commodity}
            size={22}
            preview={preview}
          />
        ))}
      </dd>
    </div>
  );
}

function FleetFacts({ vehicle }: FleetVehicle) {
  return (
    <dl className="landing-fleet-facts" aria-live="polite">
      {vehicle.facts.map(([label, value]) =>
        displayFacts.has(label) ? (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ) : null,
      )}
      <FleetGoods vehicle={vehicle} />
      <FleetRailways vehicle={vehicle} />
    </dl>
  );
}

function FleetCard({ entry, number }: { entry: FleetEntry; number: number }) {
  const [index, setIndex] = useState(0);
  const vehicle = entry.variants[index];
  return (
    <article className="landing-fleet-card">
      <div className="landing-fleet-description">
        <h3>{entry.title}</h3>
        <span>Blatt {String(number).padStart(2, '0')}</span>
        <p>{entry.subtitle}</p>
      </div>
      <FleetPortrait vehicle={vehicle} />
      <VariantPicker entry={entry} index={index} onChange={setIndex} />
      <FleetFacts vehicle={vehicle} />
    </article>
  );
}

function FleetHeading() {
  return (
    <div className="landing-fleet-heading">
      <p className="landing-kicker">FUHRPARK</p>
      <h2 id="fleet-title">Fahrzeugverzeichnis</h2>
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
  const [group, setGroup] = useState<FleetGroup>(() =>
    new URLSearchParams(location.search).get('fuhrpark') === 'gueter'
      ? 'goods'
      : 'locomotives',
  );
  return (
    <section
      id="fuhrpark"
      className="landing-fleet landing-width"
      aria-labelledby="fleet-title"
    >
      <FleetHeading />
      <FleetFilters group={group} onChange={setGroup} />
      <div className="landing-fleet-grid">
        {fleetEntries.map((entry, index) =>
          entry.group === group ? (
            <FleetCard key={entry.id} number={index + 1} entry={entry} />
          ) : null,
        )}
      </div>
      <p className="landing-fleet-note">
        Die Seitenansichten sind unterschiedlich vergrößert. Kaufpreise und
        Unterhalt findest du im Fahrzeugkatalog im Spiel.
      </p>
    </section>
  );
}
