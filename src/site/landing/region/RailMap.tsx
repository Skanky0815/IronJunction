import { MapButton } from '../../../ui/line-overview/MapFrame';
import { Lines } from '../../../ui/line-overview/NetworkMap';
import { TrainMarkers } from '../../../ui/line-overview/TrainMarkers';
import type { MapPlace } from '../../../ui/line-overview/map-scene';
import type { Journey } from '../../../ui/line-overview/regional-journeys';
import { journeyLines } from '../../../ui/line-overview/regional-lines';
import { lineId } from '../../../levels/network/station-graph';
import { playable, region, scene, type Run } from './plan';

type MapProps = {
  trains: Journey[];
  station: string;
  selected?: Run;
  pick: (id: string) => void;
  train: (id: string) => void;
};
const spot = (id: string) => scene.places.find((p) => p.id === id)!;
const empty = new Set<string>();
const { box } = scene;

function Station({
  place: p,
  station,
  pick,
}: Pick<MapProps, 'station' | 'pick'> & { place: MapPlace }) {
  const local = playable.includes(p.id);
  const border = !region.places[p.id];
  const type = border
    ? 'Nachbarbezirk'
    : local
      ? 'Spielbarer Bahnhof'
      : 'Bahnhof im Fahrplan';
  return (
    <MapButton
      className={'region-pin' + (border ? ' is-border' : '')}
      label={p.name + ' · ' + type}
      aria-pressed={p.id === station}
      onPick={() => pick(p.id)}
      transform={`translate(${p.x} ${p.y})`}
    >
      <circle r="33" fill="transparent" />
      <circle className="region-ring" r={local ? 19 : 13} />
      {local && <circle className="region-core" r="10" />}
      {border && <path d="M-8 0H8M0 -8V8" />}
      <text y={border ? -22 : 51}>{p.name}</text>
    </MapButton>
  );
}

function block(t: Journey) {
  const line = scene.lines.find((l) => l.id === lineId(t.from, t.to))!;
  const n = line.sections ?? 1;
  const i = Math.min(n - 1, Math.floor(t.fraction * n));
  const a = spot(t.from),
    b = spot(t.to);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const d = (length - 68) / n,
    angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const y = line.double ? 5 : 0;
  return (
    <line
      key={t.id}
      className="region-block"
      transform={`translate(${a.x} ${a.y}) rotate(${angle})`}
      x1={34 + d * i + 5}
      x2={34 + d * (i + 1) - 5}
      y1={y}
      y2={y}
    />
  );
}

function Route({ run }: { run: Run }) {
  return (
    <polyline
      className="region-path"
      points={run.calls
        .map(({ id }) => {
          const { x, y } = spot(id);
          return x + ',' + y;
        })
        .join(' ')}
    />
  );
}

function Cartouche() {
  return (
    <g
      className="region-cartouche"
      aria-hidden="true"
      transform="translate(593 -69)"
    >
      <path d="M-228 -21h114m228 0h114M-170 24h340" />
      <text y="-15">STRECKENPLAN</text>
      <text y="13">Bezirk {region.name}</text>
    </g>
  );
}
function Legend({ trains, train }: Pick<MapProps, 'trains' | 'train'>) {
  return (
    <>
      <div className="region-legend">
        <span>Spielbar</span>
        <span>Im Fahrplan</span>
        <span>Belegter Block laut Plan</span>
      </div>
      <div
        className="region-live"
        role="group"
        aria-label="Züge auf der Strecke"
      >
        {trains
          .filter((t) => t.id !== 'timber')
          .map((t) => (
            <button key={t.id} onClick={() => train(t.id)}>
              {t.label}
            </button>
          ))}
      </div>
    </>
  );
}
export function RailMap({ trains, station, selected, pick, train }: MapProps) {
  const lines = journeyLines(scene, trains);
  const focus = {
    hover: () => undefined,
    toggle: train,
    active: selected?.id ?? null,
    station,
    pickStation: pick,
  };
  return (
    <div className="region-sheet">
      <svg
        role="group"
        aria-label={'Streckenkarte ' + region.name}
        viewBox={[box.x, box.y - 16, box.width, box.height + 32].join(' ')}
      >
        <Cartouche />
        {selected && <Route run={selected} />}
        <Lines lines={scene.lines} live={empty}>
          {trains.filter((t) => !t.waiting).map(block)}
        </Lines>
        {scene.places.map((place) => (
          <Station key={place.id} {...{ place, station, pick }} />
        ))}
        <TrainMarkers scene={scene} lines={lines} focus={focus} />
      </svg>
      <Legend {...{ trains, train }} />
    </div>
  );
}
