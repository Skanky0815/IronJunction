import { defaultRegion } from '../../levels/regions';
import type {
  RegionDefinition,
  Location,
} from '../../levels/regions/definition';
import type { Railway } from '../../shared/railways';
import type { TownSize } from '../../shared/towns';
import {
  GRAPH_STATIONS,
  lineId,
  STATION_LINES,
  type LineKind,
} from '../../levels/network/station-graph';
import type {
  RealmNetwork,
  RealmRegion,
  RealmTown,
} from '../../levels/network/realm';

export type Spot = { x: number; y: number };
export type Box = Spot & { width: number; height: number };
export type MapPlace = Spot & { id: string; name: string; size: TownSize };
export type MapLine = {
  id: string;
  from: Spot;
  to: Spot;
  kind: LineKind;
  double: boolean;
  kilometers: number;
  mark: number;
  sections?: number;
  virtual?: boolean;
};
export type MapBorder = Spot & {
  region: string;
  name: string;
  via: string;
  railway: Railway;
};
export type MapScene = {
  places: MapPlace[];
  lines: MapLine[];
  borders: MapBorder[];
  box: Box;
};
type Cell = readonly [column: number, row: number];

const COLUMN = 190;
const ROW = 125;
const ASIDE = 50;

export const RADIUS: Record<TownSize, number> = {
  grossstadt: 17,
  provinz: 15,
  kreisstadt: 12,
  stadt: 9,
  dorf: 6,
};

export function shortName(region: Pick<RealmRegion, 'name'>) {
  return region.name.split(' · ').at(-1)!;
}

function boxAround(spots: Spot[], side: number): Box {
  const xs = spots.map((s) => s.x);
  const ys = spots.map((s) => s.y);
  const [x, y] = [Math.min(...xs) - side, Math.min(...ys) - 50];
  const width = Math.max(...xs) + side - x;
  return { x, y, width, height: Math.max(...ys) + 70 - y };
}

function stationLines(spot: (id: string) => MapPlace) {
  return STATION_LINES.filter(
    (l) =>
      l.complete && defaultRegion().places[l.a] && defaultRegion().places[l.b],
  ).map((l): MapLine => ({
    id: l.id,
    kind: l.kind,
    double: l.double,
    mark: 0.5,
    sections: l.sections,
    from: spot(l.a),
    to: spot(l.b),
    kilometers: l.meters / 1000,
  }));
}

export function kilometerSpot({ from, to, sections, id }: MapLine) {
  const k = sections === 2 ? 0.72 : sections === 4 ? 0.38 : 0.5;
  const offset = id === 'grossstadt~rosenburg' ? 0.56 : k;
  return {
    x: from.x + (to.x - from.x) * offset,
    y: from.y + (to.y - from.y) * offset,
  };
}

function stationScene(): MapScene {
  const places = GRAPH_STATIONS.filter((p) => defaultRegion().places[p.id]).map(
    ({ id, name, size, at: [x, y] }) => ({
      id,
      name,
      size,
      x,
      y,
    }),
  );
  return {
    places,
    lines: stationLines((id) => places.find((p) => p.id === id)!),
    borders: [],
    box: boxAround(places, 110),
  };
}
export const STATION_SCENE = stationScene();

export function regionOfTown({ regions }: RealmNetwork, town: string) {
  return regions.find((r) => r.towns.some(([name]) => name === town))!;
}

export function linksOf({ lines }: RealmNetwork, town: string) {
  return lines.flatMap(([a, b, kilometers]) => {
    if (a !== town && b !== town) return [];
    return [{ town: a === town ? b : a, kilometers }];
  });
}

function spotAt([column, row]: Cell): Spot {
  return { x: column * COLUMN, y: row * ROW };
}

function freeCell(from: Cell, toward: Spot, used: Set<string>, size: Cell) {
  let best: { cell: Cell; score: number } | null = null;
  const far = Math.hypot(toward.x, toward.y);
  for (let column = -1; column <= size[0] + 1; column++)
    for (let row = -1; row <= size[1] + 1; row++) {
      if (used.has(`${column},${row}`)) continue;
      const [x, y] = [column - from[0], row - from[1]];
      const near = Math.hypot(x, y);
      const along = (x * toward.x + y * toward.y) / (far * near);
      const score = along * 1.6 - near;
      if (!best || score > best.score) best = { cell: [column, row], score };
    }
  return best!.cell;
}

function neighbours(realm: RealmNetwork, region: RealmRegion) {
  const used = new Set(region.towns.map((t) => t[4].join()));
  const size: Cell = [
    Math.max(...region.towns.map((t) => t[4][0])),
    Math.max(...region.towns.map((t) => t[4][1])),
  ];
  const links = region.towns.flatMap((town) =>
    linksOf(realm, town[0]).map((link) => ({ ...link, own: town })),
  );
  return links.map(({ town, kilometers, own }) => {
    const other = regionOfTown(realm, town);
    const [x, y] = [other.at[0] - region.at[0], other.at[1] - region.at[1]];
    const cell = freeCell(own[4], { x, y }, used, size);
    used.add(cell.join());
    const spot = spotAt(cell);
    spot.x += Math.sign(cell[0] - own[4][0]) * ASIDE;
    return { other, town, kilometers, from: spotAt(own[4]), spot };
  });
}

function onMainLine(
  realm: RealmNetwork,
  towns: readonly RealmTown[],
  [name, size]: RealmTown,
): boolean {
  return (
    size !== 'dorf' ||
    linksOf(realm, name).length > 0 ||
    towns.some((t) => t[2] === name && onMainLine(realm, towns, t))
  );
}

function ownLines(realm: RealmNetwork, region: RealmRegion): MapLine[] {
  const spots = new Map(region.towns.map((t) => [t[0], spotAt(t[4])]));
  return region.towns.slice(1).map((town) => {
    const [name, , parent, kilometers] = town;
    const kind = onMainLine(realm, region.towns, town) ? 'main' : 'branch';
    const [from, to] = [spots.get(parent)!, spots.get(name)!];
    return { id: name, from, to, kind, double: false, kilometers, mark: 0.5 };
  });
}

export function regionScene(
  realm: RealmNetwork,
  region: RealmRegion,
): MapScene {
  const links = neighbours(realm, region);
  const places = region.towns.map(([name, size, , , cell]) => {
    return { id: name, name, size, ...spotAt(cell) };
  });
  const across = links.map(({ town, from, spot, kilometers }): MapLine => {
    const mark = from.y === spot.y ? 0.3 : 0.48;
    const line = { from, to: spot, kilometers, mark };
    return { id: `nach-${town}`, kind: 'main', double: false, ...line };
  });
  const borders = links.map(({ other, town, spot }) => ({
    ...{ region: other.id, railway: other.railway },
    ...{ name: shortName(other), via: town, ...spot },
  }));
  return {
    ...{ places, borders },
    lines: [...ownLines(realm, region), ...across],
    box: boxAround([...places, ...borders], 125),
  };
}

function pin(id: string, { name, size, at: [x, y] }: Location): MapPlace {
  return { id, name, size, x, y };
}
const scenes = new WeakMap<RegionDefinition, MapScene>();
export function districtScene(r: RegionDefinition) {
  const cached = scenes.get(r);
  if (cached) return cached;
  const places = [
    ...Object.entries(r.places).map(([id, p]) => pin(id, p)),
    ...r.borders.map((b) => pin(b.id, b)),
  ];
  const spot = (id: string) => places.find((p) => p.id === id)!;
  const lines = mapLines(r, spot);
  const scene = { places, lines, borders: [], box: boxAround(places, 140) };
  scenes.set(r, scene);
  return scene;
}
export const districtEnds = defaultRegion().borders.map((b) => pin(b.id, b));
export const DISTRICT_SCENE = districtScene(defaultRegion());

function mapLines(r: RegionDefinition, spot: (id: string) => MapPlace) {
  const lines = r.lines.map(
    ({ a, b, meters, sections, main, double }): MapLine => {
      const id = lineId(a, b);
      const [from, to] = id.split('~');
      return {
        id,
        from: spot(from),
        to: spot(to),
        sections,
        kind: main ? 'main' : 'branch',
        double: !!double,
        mark: 0.5,
        kilometers: meters / 1000,
      };
    },
  );
  return [...lines, ...borderLines(r, spot)];
}
function borderLines(r: RegionDefinition, spot: (id: string) => MapPlace) {
  const lines: MapLine[] = [];
  for (const b of r.borders)
    lines.push({
      id: lineId(b.id, b.via),
      from: spot(b.id),
      to: spot(b.via),
      sections: b.sections,
      kind: 'main',
      double: false,
      mark: 0.5,
      kilometers: b.meters / 1000,
      virtual: true,
    });
  return lines;
}
