import { AlbrechtQuote } from './AlbrechtQuote';
import { GoodsBadge } from '../../ui/common/WagonGoods';
import { RailwayFilter } from '../../ui/common/RailwayFilter';
import { type Railway, railways } from '../../shared/railways';
import { RailwayEmblem } from '../../ui/common/RailwayEmblem';
import { useState } from 'react';
import { FleetPortrait } from './FleetPortrait';
import { VariantButtons } from '../../ui/common/VariantButtons';
import {
  fleetGroups,
  fleetSections,
  type FleetEntry,
  type FleetGroup,
} from './fleet-data';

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
        <h4>{vehicle.title}</h4>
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
  baggage:
    'Erst das Gepäck, dann die Abfahrt. Die umgekehrte Reihenfolge hat sich nicht bewährt.',
  mail: 'Die Post fährt mit dem Zug. Hinterherlaufen darf sie nicht.',
  service:
    'Ein Arbeitswagen darf schmutzig sein. Im Weg stehen darf er trotzdem nicht.',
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
  groups,
  group,
  onChange,
}: {
  groups: ReturnType<typeof fleetGroups>;
  group: FleetGroup;
  onChange: (group: FleetGroup) => void;
}) {
  return (
    <div
      className="landing-fleet-filters"
      role="group"
      aria-label="Fahrzeuggruppe"
    >
      {groups.map(({ id, title }) => (
        <button
          key={id}
          type="button"
          aria-pressed={group === id}
          onClick={() => onChange(id)}
        >
          {title}
        </button>
      ))}
    </div>
  );
}

function FleetSections({
  group,
  railway,
}: {
  group: FleetGroup;
  railway: Railway | null;
}) {
  const sections = fleetSections(group, railway);
  return sections.map(({ id, title, entries }) => (
    <section key={id} className="landing-fleet-section" aria-label={title}>
      {sections.length > 1 && <h3>{title}</h3>}
      <div className="landing-fleet-grid">
        {entries.map((entry) => (
          <FleetCard key={entry.id + '/' + railway} entry={entry} />
        ))}
      </div>
    </section>
  ));
}

export function Fleet() {
  const [railway, setRailway] = useState<Railway | null>(null);
  const [chosen, setGroup] = useState<FleetGroup>(() =>
    new URLSearchParams(location.search).get('fuhrpark') === 'gueter'
      ? 'goods'
      : 'locomotives',
  );
  const groups = fleetGroups(railway);
  const { id: group } = groups.find((g) => g.id === chosen) ?? groups[0];
  return (
    <section
      id="fuhrpark"
      className="landing-fleet landing-width"
      aria-labelledby="fleet-title"
    >
      <FleetHeading group={group} />
      <FleetFilters groups={groups} group={group} onChange={setGroup} />
      <RailwayFilter railway={railway} onRailway={setRailway} />
      <FleetSections group={group} railway={railway} />
      <p className="landing-fleet-note">
        Die Seitenansichten sind unterschiedlich vergrößert.
      </p>
    </section>
  );
}
