import { AlbrechtQuote } from './AlbrechtQuote';
import { GoodsBadge } from '../../ui/common/WagonGoods';
import { RailwayFilter } from '../../ui/common/RailwayFilter';
import { type Railway, railways } from '../../shared/railways';
import { RailwayEmblem } from '../../ui/common/RailwayEmblem';
import { useState } from 'react';
import { FleetPortrait } from './FleetPortrait';
import { VariantButtons } from '../../ui/common/VariantButtons';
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

const locomotiveFacts = new Set([
  'Gebaut ab',
  'Länge über Puffer',
  'Leistung',
  'Eigengewicht',
  'Höchstgeschwindigkeit',
]);

const wagonFacts = new Set([
  'Gattungszeichen',
  'Privatwagenzeichen',
  'Gebaut ab',
  'Zeitgenössisch belegt',
  'Höchstgeschwindigkeit',
  'Ladegewicht',
  'Waren im Spiel',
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

function FleetFact({
  vehicle,
  row,
}: FleetVehicle & { row: FleetEntry['variants'][number]['facts'][number] }) {
  const [label, value, goods] = row;
  if (label === 'Waren im Spiel' && goods)
    return (
      <div className="landing-fleet-goods">
        <dt>{vehicle.purchasable ? label : 'Vorschau'}</dt>
        <dd>
          {goods.map(({ id }) => (
            <GoodsBadge
              key={id}
              id={id}
              size={22}
              preview={!vehicle.purchasable}
            />
          ))}
        </dd>
      </div>
    );
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
function FleetFacts({ vehicle }: FleetVehicle) {
  const fields = vehicle.kind === 'locomotive' ? locomotiveFacts : wagonFacts;
  const facts = vehicle.facts.filter(([label]) => fields.has(label));
  return (
    <dl className="landing-fleet-facts" aria-live="polite">
      {facts.map((row) => (
        <FleetFact key={row[0]} row={row} vehicle={vehicle} />
      ))}
      <FleetRailways vehicle={vehicle} />
    </dl>
  );
}
function FleetCard({ entry }: { entry: FleetEntry }) {
  const [index, setIndex] = useState(0);
  const vehicle = entry.variants[index];
  return (
    <article className="landing-fleet-card">
      <div className="landing-fleet-description">
        <h3>{vehicle.title}</h3>

        <p>{vehicle.subtitle}</p>
      </div>
      <FleetPortrait vehicle={vehicle} />
      <VariantPicker entry={entry} index={index} onChange={setIndex} />
      <FleetFacts vehicle={vehicle} />
    </article>
  );
}

const remarks: Record<FleetGroup, string> = {
  locomotives:
    'Für drei Wagen am Schuppen genügt die T 3. Die Schnellzuglok hätte dort allenfalls die bessere Aussicht.',
  coaches:
    'Die Reisenden sitzen schon. Sehr schön. Und wo, wenn ich fragen darf, bringen Sie das Gepäck unter?',
  goods: 'Der Begleitwagen hat seinen Platz. Nur offenbar nicht in Ihrem Zug.',
};

function FleetHeading({ group }: { group: FleetGroup }) {
  return (
    <div className="landing-fleet-heading">
      <p className="landing-kicker">FUHRPARK</p>
      <h2 id="fleet-title">Fahrzeugverzeichnis</h2>
      <AlbrechtQuote>{remarks[group]}</AlbrechtQuote>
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

function fleetCards(group: FleetGroup, railway: Railway | null) {
  return fleetEntries.map((entry) => {
    if (entry.group !== group) return null;
    const variants = entry.variants
      .filter((v) => !railway || v.suppliers.includes(railway))
      .map((v) =>
        railway && v.kind !== 'locomotive'
          ? { ...v, administration: railway }
          : v,
      );
    if (!variants.length) return null;
    return (
      <FleetCard
        key={entry.id + '/' + railway}
        entry={{ ...entry, variants }}
      />
    );
  });
}

export function Fleet() {
  const [railway, setRailway] = useState<Railway | null>(null);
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
      <FleetHeading group={group} />
      <FleetFilters group={group} onChange={setGroup} />
      <RailwayFilter railway={railway} onRailway={setRailway} />
      <div className="landing-fleet-grid">{fleetCards(group, railway)}</div>
      <p className="landing-fleet-note">
        Die Seitenansichten sind unterschiedlich vergrößert.
      </p>
    </section>
  );
}
