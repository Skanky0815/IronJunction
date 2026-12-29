import { emptyDraft } from './draft';
import {
  lineId,
  rounded,
  type Draft,
  type Flow,
  type PlannedLine,
  type PortRef,
  type Region,
  type Site,
} from './model';
import { isNeed, NEED_IDS, type Need } from '../../shared/needs';
import {
  line,
  STATE_LINES,
  STATES,
  stationId,
  type State,
  type Town,
} from './states';
import { layoutOf } from './states-layout';
import { BASKETS, sitesOf, stateNeed } from './states-works';

type Trade = { ref: PortRef; station: string; good: string; left: number };
type Distance = (a: string, b: string) => number;

function townDemands(state: State, sites: Site[], need: Need): Trade[] {
  const total = stateNeed(state, need);
  const goods = Object.entries(BASKETS[need]).map(([good, share]) => ({
    good,
    left: rounded(total * share),
  }));
  const towns = sites.filter((s) => s.town);
  const amount = (s: Site) => s.inputs.find((p) => p.id === need)!.amount;
  return towns
    .sort((a, b) => amount(a) - amount(b))
    .flatMap((site) => {
      let open = amount(site);
      return goods.flatMap((g) => {
        const left = rounded(Math.min(open, g.left));
        if (left <= 0) return [];
        open = rounded(open - left);
        g.left = rounded(g.left - left);
        const ref = { site: site.id, port: need };
        return [{ ref, station: site.station, good: g.good, left }];
      });
    });
}

function demandsOf(state: State, sites: Site[]): Trade[] {
  const works = sites.flatMap((site) =>
    site.inputs
      .filter((p) => !isNeed(p.id))
      .map((p) => ({
        ref: { site: site.id, port: p.id },
        station: site.station,
        good: p.id,
        left: p.amount,
      })),
  );
  return [
    ...NEED_IDS.flatMap((need) => townDemands(state, sites, need)),
    ...works,
  ];
}

function suppliesOf(site: Site): Trade[] {
  return site.outputs.map((p) => ({
    ref: { site: site.id, port: p.id },
    station: site.station,
    good: p.id,
    left: p.amount,
  }));
}

function distances(stations: string[], lines: readonly PlannedLine[]) {
  const near = new Map(stations.map((id) => [id, [] as [string, number][]]));
  for (const { a, b, meters } of lines) {
    near.get(a)!.push([b, meters]);
    near.get(b)!.push([a, meters]);
  }
  const from = (start: string) => {
    const far = new Map([[start, 0]]);
    const queue = [start];
    for (const at of queue)
      for (const [next, meters] of near.get(at)!) {
        const way = far.get(at)! + meters;
        if (way >= (far.get(next) ?? Infinity)) continue;
        far.set(next, way);
        queue.push(next);
      }
    return far;
  };
  const table = new Map(stations.map((id) => [id, from(id)]));
  return (a: string, b: string) => table.get(a)!.get(b) ?? Infinity;
}

function flowsFor(groups: [Trade[], Trade[]][], far: Distance): Flow[] {
  const flows: Flow[] = [];
  const deliver = (demand: Trade, supplies: Trade[]) => {
    const matching = supplies
      .filter((s) => s.good === demand.good && s.left > 0)
      .sort(
        (a, b) =>
          far(a.station, demand.station) - far(b.station, demand.station),
      );
    for (const supply of matching) {
      const amount = rounded(Math.min(demand.left, supply.left));
      if (amount <= 0) return;
      demand.left = rounded(demand.left - amount);
      supply.left = rounded(supply.left - amount);
      const id = `f${flows.length + 1}`;
      flows.push({ id, from: supply.ref, to: demand.ref, amount });
    }
  };
  for (const [demands, supplies] of groups)
    for (const demand of demands) deliver(demand, supplies);
  const all = groups.flatMap(([, supplies]) => supplies);
  for (const [demands] of groups)
    for (const demand of demands) deliver(demand, all);
  return flows;
}

function linesIn({ towns }: State) {
  return towns
    .slice(1)
    .map(([name, , parent, kilometers]) => line(parent, name, kilometers));
}

function regionOf({ name, at, towns }: State): Region {
  const stations = towns.map(([town]) => stationId(town));
  return { hub: stations[0], name, at: { ...at }, stations };
}

function onMainLine(
  { towns }: Pick<State, 'towns'>,
  [name, size]: Town,
): boolean {
  const id = stationId(name);
  return (
    size !== 'dorf' ||
    STATE_LINES.some((l) => l.a === id || l.b === id) ||
    towns.some((t) => t[2] === name && onMainLine({ towns }, t))
  );
}

function settings() {
  const own = STATES.flatMap((state) =>
    state.towns.slice(1).map((town) => {
      const kind = onMainLine(state, town) ? 'main' : 'branch';
      return [lineId(stationId(town[2]), stationId(town[0])), { kind }];
    }),
  );
  const between = STATE_LINES.map((l) => [lineId(l.a, l.b), { kind: 'main' }]);
  return Object.fromEntries([...own, ...between]);
}

function stationsOf() {
  const all = STATES.flatMap((s) =>
    s.towns.map(([name]) => ({ id: stationId(name), name, of: s.railway })),
  );
  return {
    stations: all.map(({ id, name }) => ({ id, name })),
    administrations: Object.fromEntries(all.map((s) => [s.id, s.of])),
  };
}

export function statesDraft(id: string, name: string): Draft {
  const sites = STATES.map(sitesOf);
  const { stations, administrations } = stationsOf();
  const lines = structuredClone([...STATE_LINES, ...STATES.flatMap(linesIn)]);
  const groups = STATES.map((state, i): [Trade[], Trade[]] => [
    demandsOf(state, sites[i]),
    sites[i].flatMap(suppliesOf),
  ]);
  const far = distances(
    stations.map((s) => s.id),
    lines,
  );
  return {
    ...emptyDraft(id, name),
    standalone: true,
    regions: STATES.map(regionOf),
    sites: sites.flat(),
    flows: flowsFor(groups, far),
    ...{ stations, lines, administrations },
    positions: Object.assign(
      {},
      ...STATES.map((s, i) => layoutOf(s, sites[i])),
    ),
    lineSettings: settings(),
  };
}
