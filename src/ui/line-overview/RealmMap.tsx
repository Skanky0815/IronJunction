import { memo } from 'react';
import borders from '../../shared/germany-1920.json';
import type { Railway } from '../../shared/railways';
import type { RealmNetwork, RealmRegion } from '../../levels/network/realm';
import { NETWORK_PLACE } from '../../levels/network/station-graph';
import { regionOfTown, shortName } from './map-scene';
import { Crest, MapButton, MapFrame } from './MapFrame';
import type { Fit } from './use-map-camera';

export type HomeNetwork = {
  position?: readonly [number, number];
  name: string;
  railway: Railway;
};
type Props = {
  realm: RealmNetwork;
  home: HomeNetwork;
  open: (region: string | null) => void;
};

const SOURCE =
  'https://commons.wikimedia.org/wiki/File:Weimar_Republic_states_and_provinces.svg';
const LICENSE = 'https://creativecommons.org/licenses/by-sa/4.0/';

const FIT: Fit = {
  box: { x: -45, y: 45, width: 695, height: 492 },
  most: 2,
  foot: 0,
  focus: { x: 310, y: 230 },
};

function Land(props: {
  railway: string;
  paths: readonly string[];
  onClick?: () => void;
}) {
  const { railway, paths, onClick } = props;
  return (
    <g
      data-railway={railway}
      className={onClick && 'is-open'}
      onClick={onClick}
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

function pathsOf({ railway, provinces }: RealmRegion): readonly string[] {
  if (provinces) return provinces.map((i) => borders.preussen[i]);
  return railway in borders ? borders[railway as keyof typeof borders] : [];
}

function Lands({ realm, open }: Props) {
  const taken = new Set(realm.regions.flatMap((r) => r.provinces ?? []));
  const rest = borders.preussen.filter((_, i) => !taken.has(i));
  return (
    <g className="realm-land" aria-hidden="true">
      <Land railway="other" paths={borders.other} />
      <Land
        railway="preussen"
        paths={[...rest, ...borders.hessen]}
        onClick={() => open(null)}
      />
      {realm.regions.map((r) => (
        <Land
          key={r.id}
          railway={r.railway}
          paths={pathsOf(r)}
          onClick={() => open(r.id)}
        />
      ))}
    </g>
  );
}

function mainLines(realm: RealmNetwork) {
  const links = realm.lines.map(([a, b]) => {
    const ends = [regionOfTown(realm, a), regionOfTown(realm, b)];
    ends.sort((one, two) => one.id.localeCompare(two.id));
    return [`${ends[0].id}~${ends[1].id}`, ends] as const;
  });
  return [...new Map(links)];
}

function MainLines({ realm }: Pick<Props, 'realm'>) {
  return (
    <g className="realm-lines" aria-hidden="true">
      {mainLines(realm).map(([id, [from, to]]) => {
        const d = `M${from.at.join(' ')}L${to.at.join(' ')}`;
        return (
          <g key={id}>
            <path className="map-casing" d={d} />
            <path d={d} />
          </g>
        );
      })}
    </g>
  );
}

function Marker(props: {
  at: readonly [number, number];
  name: string;
  railway: Railway;
  home?: boolean;
  onPick: () => void;
}) {
  const { at, name, railway, home, onPick } = props;
  const [x, y] = at;
  return (
    <MapButton
      label={home ? `${name}, dein Dienstort` : name}
      className={`realm-marker ${home ? 'is-home' : ''}`}
      onPick={onPick}
    >
      <circle className="map-mark" cx={x} cy={y} r="17" />
      <Crest railway={railway} x={x} y={y} size={24} />
      <text x={x} y={y + 31}>
        {name}
      </text>
      {home && (
        <text className="map-duty" x={x} y={y + 43}>
          Dein Dienstort
        </text>
      )}
    </MapButton>
  );
}

function SeaLabels() {
  return (
    <g aria-hidden="true">
      <text className="realm-sea" x="55" y="80">
        Nordsee
      </text>
      <text className="realm-sea" x="300" y="72">
        Ostsee
      </text>
    </g>
  );
}

const Realm = memo(function Realm({ realm, home, open }: Props) {
  return (
    <>
      <Lands realm={realm} home={home} open={open} />
      <SeaLabels />
      <MainLines realm={realm} />
      {realm.regions.map((r) => (
        <Marker
          key={r.id}
          at={r.at}
          name={shortName(r)}
          railway={r.railway}
          onPick={() => open(r.id)}
        />
      ))}
      <Marker
        at={home.position ?? NETWORK_PLACE}
        {...home}
        home
        onPick={() => open(null)}
      />
    </>
  );
});

export function RealmMap(props: Props) {
  return (
    <div className="line-sheet is-realm">
      <MapFrame fit={FIT} label="Karte des Gesamtnetzes">
        <Realm {...props} />
      </MapFrame>
      <p className="line-map-source">
        Kartengrundlage: <a href={SOURCE}>Shadowxfox und Master Uegly</a> ·
        Bearbeitung unter <a href={LICENSE}>CC BY-SA 4.0</a>
      </p>
    </div>
  );
}
