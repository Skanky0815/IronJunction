import { memo, type ReactNode } from 'react';
import type { Railway } from '../../shared/railways';
import { RailwayEmblem } from '../common/RailwayEmblem';
import {
  RADIUS,
  type MapBorder,
  type MapLine,
  type MapPlace,
  type MapScene,
  type Spot,
} from './map-scene';
import { Crest, MapButton, MapFrame } from './MapFrame';
import type { Fit } from './use-map-camera';

const GAUGE = 5;

function Rail({ line, shift = 0 }: { line: MapLine; shift?: number }) {
  const { from, to, kind, double } = line;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const x = (-(to.y - from.y) / length) * shift;
  const y = ((to.x - from.x) / length) * shift;
  return (
    <line
      className={`map-rail is-${kind} ${double ? 'is-double' : ''}`}
      x1={from.x + x}
      y1={from.y + y}
      x2={to.x + x}
      y2={to.y + y}
    />
  );
}

export function Distance({ at, kilometers }: { at: Spot; kilometers: number }) {
  const text = `${kilometers} km`;
  const width = text.length * 9 + 8;
  return (
    <>
      <rect
        className="map-ground"
        x={at.x - width / 2}
        y={at.y - 11}
        width={width}
        height="22"
      />
      <text className="map-distance" x={at.x} y={at.y + 5}>
        {text}
      </text>
    </>
  );
}

function Lines({ lines, live }: { lines: MapLine[]; live: Set<string> }) {
  const at = ({ from, to, mark }: MapLine) => ({
    x: from.x + (to.x - from.x) * mark,
    y: from.y + (to.y - from.y) * mark,
  });
  const labelled = lines.filter((l) => !live.has(l.id));
  return (
    <g aria-hidden="true">
      {lines.flatMap((l) =>
        (l.double ? [-GAUGE, GAUGE] : [0]).map((shift) => (
          <Rail key={`${l.id}${shift}`} line={l} shift={shift} />
        )),
      )}
      {labelled.map((l) => (
        <Distance key={l.id} at={at(l)} kilometers={l.kilometers} />
      ))}
    </g>
  );
}

type PlaceProps = {
  place: MapPlace;
  home: boolean;
  active: boolean;
  pick: (id: string) => void;
};

function Place({ place, home, active, pick }: PlaceProps) {
  const { id, name, size, x, y } = place;
  const r = RADIUS[size];
  const state = `${home ? 'is-home' : ''} ${active ? 'is-active' : ''}`;
  return (
    <MapButton
      label={`Bahnhof ${name}`}
      className={`map-place ${state}`}
      aria-pressed={active}
      onPick={() => pick(id)}
    >
      <circle className="map-reach" cx={x} cy={y} r="28" />
      <circle className="map-mark" cx={x} cy={y} r={r} />
      <text className={r > 10 ? 'is-large' : ''} x={x} y={y + r + 22}>
        {name}
      </text>
      {home && (
        <text className="map-duty" x={x} y={y + r + 42}>
          Dein Dienstort
        </text>
      )}
    </MapButton>
  );
}

function Border(props: { border: MapBorder; open: (region: string) => void }) {
  const { region, name, via, railway, x, y } = props.border;
  const width = Math.max(name.length * 10.5, (via.length + 5) * 7.6) + 80;
  const left = x - width / 2;
  const middle = left + 58 + (width - 74) / 2;
  return (
    <MapButton
      label={`${name} über ${via}`}
      className="map-border"
      data-railway={railway}
      onPick={() => props.open(region)}
    >
      <rect x={left} y={y - 32} width={width} height="64" rx="32" />
      <circle className="map-shield" cx={left + 32} cy={y} r="26" />
      <Crest railway={railway} x={left + 32} y={y} size={40} />
      <text x={middle} y={y - 3}>
        {name}
      </text>
      <text className="map-via" x={middle} y={y + 17}>
        über {via}
      </text>
    </MapButton>
  );
}

type SchemeProps = {
  scene: MapScene;
  home?: string;
  picked: string | null;
  live: Set<string>;
  pick: (id: string) => void;
  open: (region: string) => void;
};

const Scheme = memo(function Scheme(props: SchemeProps) {
  const { scene, home, picked, live, pick, open } = props;
  return (
    <>
      <Lines lines={scene.lines} live={live} />
      {scene.borders.map((b) => (
        <Border key={b.via} border={b} open={open} />
      ))}
      {scene.places.map((p) => (
        <Place
          key={p.id}
          place={p}
          home={p.id === home}
          active={p.id === picked}
          pick={pick}
        />
      ))}
    </>
  );
});

function Cartouche({ name, railway }: { name: string; railway: Railway }) {
  return (
    <div className="line-map-title">
      <RailwayEmblem region={railway} />
      <b>{name}</b>
    </div>
  );
}

export function NetworkMap(
  props: SchemeProps & {
    fit: Fit;
    name: string;
    railway: Railway;
    children?: ReactNode;
  },
) {
  const { fit, name, railway, children, ...scheme } = props;
  return (
    <MapFrame
      fit={fit}
      label={`Streckenkarte ${name}`}
      title={<Cartouche name={name} railway={railway} />}
    >
      <Scheme {...scheme} />
      {children}
    </MapFrame>
  );
}
