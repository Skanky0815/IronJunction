import { ArrowLeft } from 'lucide-react';

import { StationPreview } from '../common/StationPreview';
import { railwayCodes, railways } from '../../shared/railways';
import type { StationKey } from '../../shared/district';
import type { LevelData } from '../../levels/catalog';
import { playableLevels } from '../../levels/playable';
import { RailwayEmblem } from '../common/RailwayEmblem';

export type StationChoice = StationKey | { tutorial: StationKey };
type Station = Pick<LevelData, 'id' | 'menu' | 'station'>;
function StationDetails({ station }: { station: Station['menu'] }) {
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

function StationActions({ level, onChoose, focus }: CardProps) {
  const { menu, id, station } = level;
  return (
    <div className="station-actions">
      {menu.tutorial && (
        <button
          type="button"
          className="primary"
          autoFocus={focus}
          onClick={() => onChoose({ tutorial: id })}
        >
          {menu.tutorial.label}
        </button>
      )}
      <button
        type="button"
        className="secondary"
        autoFocus={focus && !menu.tutorial}
        onClick={() => onChoose(id)}
      >
        {menu.startLabel ?? station.name + ' starten'}
      </button>
    </div>
  );
}
type CardProps = Pick<PickerProps, 'onChoose'> & {
  level: Station;
  focus: boolean;
};
function StationCard(props: CardProps) {
  const { menu } = props.level;
  return (
    <article className="station-card">
      <StationPreview key={menu.preview} preview={menu.preview} />
      <div className="station-card-body">
        <h3>{menu.title}</h3>
        <p>{menu.description}</p>
        <StationDetails station={menu} />
        <StationActions {...props} />
      </div>
    </article>
  );
}

export function StationPicker({ onChoose, onBack }: PickerProps) {
  const stations = playableLevels().sort((a, b) => a.menu.order - b.menu.order);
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
        {stations.map((station, index) => (
          <StationCard
            key={station.id}
            level={station}
            focus={index === 0}
            onChoose={onChoose}
          />
        ))}
      </div>
    </>
  );
}
