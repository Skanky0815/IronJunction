import { StationContact } from './StationContact';
import type { RegionDefinition } from '../../levels/regions/definition';
import { railways, railwayCodes, type Railway } from '../../shared/railways';
import { TOWNS } from '../../shared/towns';
import type {
  RealmNetwork,
  RealmRegion,
  RealmTown,
} from '../../levels/network/realm';
import {
  GRAPH_STATIONS,
  STATION_LINES,
} from '../../levels/network/station-graph';
import { RailwayEmblem } from '../common/RailwayEmblem';
import { linksOf } from './map-scene';

type Link = { town: string; kilometers: number };

function Links({ links }: { links: Link[] }) {
  return (
    <>
      <dt>Strecken</dt>
      <dd>
        {links.map(({ town, kilometers }) => (
          <span key={town}>
            {town}, {kilometers} km
          </span>
        ))}
      </dd>
    </>
  );
}

function NoReports() {
  return (
    <p className="line-detail-unknown">
      Von dort liegen dir keine Zugmeldungen vor.
    </p>
  );
}

function stationLinks(id: string, r?: RegionDefinition): Link[] {
  if (r)
    return r.lines
      .filter((l) => l.a === id || l.b === id)
      .map((l) => ({
        town: r.places[l.a === id ? l.b : l.a].name,
        kilometers: l.meters / 1000,
      }))
      .concat(
        r.borders
          .filter((b) => b.via === id)
          .map((b) => ({ town: b.name, kilometers: b.meters / 1000 })),
      );

  const name = (other: string) =>
    GRAPH_STATIONS.find((s) => s.id === other)!.name;
  return STATION_LINES.filter(
    (l) => l.complete && (l.a === id || l.b === id),
  ).map((l) => ({
    town: name(l.a === id ? l.b : l.a),
    kilometers: l.meters / 1000,
  }));
}

export function GraphStationDetail(props: {
  id: string;
  home: boolean;
  region?: RegionDefinition;
}) {
  const station =
    props.region?.places[props.id] ??
    GRAPH_STATIONS.find((s) => s.id === props.id);
  if (!station) return null;
  return (
    <>
      <h3>
        {station.name}{' '}
        <small>{'role' in station ? station.role : undefined}</small>
      </h3>
      <StationContact id={props.id} />
      <dl>
        <Links links={stationLinks(props.id, props.region)} />
      </dl>
      {props.home ? <p>Hier versiehst du deinen Dienst.</p> : <NoReports />}
    </>
  );
}

function townLinks(
  realm: RealmNetwork,
  { towns }: RealmRegion,
  [name, , parent, kilometers]: RealmTown,
): Link[] {
  return [
    ...(parent ? [{ town: parent, kilometers }] : []),
    ...towns
      .filter((t) => t[2] === name)
      .map((t) => ({ town: t[0], kilometers: t[3] })),
    ...linksOf(realm, name),
  ];
}

export function TownDetail(props: {
  realm: RealmNetwork;
  region: RealmRegion;
  town: string;
}) {
  const { realm, region, town } = props;
  const own = region.towns.find(([name]) => name === town);
  if (!own) return null;
  const [name, size] = own;
  return (
    <>
      <RailwayEmblem region={region.railway} />
      <h3>
        {name} <small>{TOWNS[size].name}</small>
      </h3>
      <dl>
        <dt>Bahn</dt>
        <dd>{railwayCodes[region.railway]}</dd>
        <Links links={townLinks(realm, region, own)} />
      </dl>
      <NoReports />
    </>
  );
}

export function RegionDetail({ region }: { region: RealmRegion }) {
  return (
    <>
      <RailwayEmblem region={region.railway} />
      <h3>{region.name}</h3>
      <p>
        Strecken der {railwayCodes[region.railway]} Die farbigen Felder am Rand
        führen zu den Nachbarn.
      </p>
    </>
  );
}

export function HomeDetail(props: {
  name: string;
  railway: Railway;
  reported: string[];
}) {
  const names = new Intl.ListFormat('de').format(props.reported);
  return (
    <>
      <RailwayEmblem region={props.railway} />
      <h3>
        {railways[props.railway]} · {props.name}
      </h3>
      <p>
        Wähle einen Zug für Laufweg und Wagen oder einen Bahnhof für seinen
        Verkehr und seine Lager.
      </p>
      {names && <p>Gemeldet werden dir die Züge von und nach {names}.</p>}
    </>
  );
}
