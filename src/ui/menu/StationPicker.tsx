import { ArrowLeft } from 'lucide-react';
import falkenried from '../../rendering/assets/promotion/falkenried-station.webp';
import westhafen from '../../rendering/assets/promotion/westhafen.webp';
import kleinwalde from '../../rendering/assets/promotion/kleinwalde.webp';
import { railwayCodes, railways } from '../../shared/railways';
import type { Railway } from '../../shared/railways';
import { RailwayEmblem } from '../common/RailwayEmblem';

export type StationChoice =
  'tutorial' | 'kleinwalde' | 'falkenried' | 'westhafen';

type Station = {
  id: Exclude<StationChoice, 'tutorial'>;
  name: string;
  description: string;
  image: string;
  region: Railway;
  connections: string;
  complexity: string;
  actions: { id: StationChoice; label: string }[];
};

const stations: Station[] = [
  {
    id: 'kleinwalde',
    name: 'Kleinwalde · Endbahnhof',
    description:
      'Setze die T 11 um und stelle die Güterwagen an den Ladeplätzen zu. Im Tutorial begleitet dich Albrecht von Hagen von der Einfahrt bis zur Abfahrt.',
    image: kleinwalde,
    region: 'preussen',
    connections: 'Laderampe, Ladestraße, Holzplatz',
    complexity: 'Niedrig',
    actions: [
      { id: 'tutorial', label: 'Tutorial starten' },
      { id: 'kleinwalde', label: 'Freie Übung starten' },
    ],
  },
  {
    id: 'falkenried',
    name: 'Falkenried · Rangierbahnhof',
    description:
      'Zwischen Westhafen und Lindenau treffen Reise- und Güterzüge aufeinander. Halte den Durchgang frei und verteile die Wagen auf die Anschlüsse.',
    image: falkenried,
    region: 'preussen',
    connections: 'Sägewerk, Schotterwerk, Güterschuppen, Bahnbetriebswerk',
    complexity: 'Hoch',
    actions: [{ id: 'falkenried', label: 'Falkenried starten' }],
  },
  {
    id: 'westhafen',
    name: 'Westhafen · Hafenbahn',
    description:
      'Die T 11 setzt am Kopfbahnhof über U1 um. Halte die Durchgangsgleise frei und rangiere mit der T 16.1 am Kai. Ohne Speichern.',
    image: westhafen,
    region: 'preussen',
    connections: 'Kohlenlager, Fischschuppen, Frachtkai',
    complexity: 'Hoch',
    actions: [{ id: 'westhafen', label: 'Westhafen starten' }],
  },
];

function StationDetails({ station }: { station: Station }) {
  return (
    <dl className="station-facts">
      <div>
        <dt>Hoheitsgebiet</dt>
        <dd className="station-territory">
          <RailwayEmblem region={station.region} />
          <span>
            {railways[station.region]} · {railwayCodes[station.region]}
          </span>
        </dd>
      </div>
      <div>
        <dt>Anschlüsse</dt>
        <dd>{station.connections}</dd>
      </div>
      <div>
        <dt>Komplexität</dt>
        <dd>{station.complexity}</dd>
      </div>
    </dl>
  );
}

type PickerProps = {
  onChoose: (id: StationChoice) => void;
  onBack: () => void;
};

function StationCard({
  station,
  onChoose,
}: Pick<PickerProps, 'onChoose'> & { station: Station }) {
  return (
    <article className="station-card">
      <img src={station.image} alt="" width="360" height="200" />
      <div className="station-card-body">
        <h3>{station.name}</h3>
        <p>{station.description}</p>
        <StationDetails station={station} />
        <div className="station-actions">
          {station.actions.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={id === 'tutorial' ? 'primary' : 'secondary'}
              autoFocus={id === 'tutorial'}
              onClick={() => onChoose(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

export function StationPicker({ onChoose, onBack }: PickerProps) {
  return (
    <>
      <div className="station-picker-heading">
        <h2>Stationsauswahl</h2>
        <button type="button" className="secondary compact" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Zurück
        </button>
      </div>
      <div className="station-grid">
        {stations.map((station) => (
          <StationCard key={station.id} station={station} onChoose={onChoose} />
        ))}
      </div>
    </>
  );
}
