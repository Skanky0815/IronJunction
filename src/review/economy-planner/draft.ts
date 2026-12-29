import type { Railway } from '../../shared/railways';
import { BASE_FLOWS, BASE_SITES } from './base-sites';
import { BASE_LINES, networkOf } from './base-network';
import {
  lineId,
  type Direction,
  type Draft,
  type Flow,
  type LineSetting,
  type PlannedLine,
  type Point,
  type PortRef,
  type Region,
  type Site,
} from './model';
import { accepts, isNeed, NEED_IDS } from '../../shared/needs';
import { TOWNS, type TownSize } from '../../shared/towns';
import { port, siteFrom, TEMPLATES } from './templates';

export function nextId(prefix: string, used: { id: string }[]) {
  const ids = new Set(used.map((u) => u.id));
  let n = 1;
  while (ids.has(prefix + n)) n++;
  return prefix + n;
}

function without<T>(entries: Record<string, T>, id: string) {
  return Object.fromEntries(Object.entries(entries).filter(([k]) => k !== id));
}

export function emptyDraft(id: string, name: string): Draft {
  return {
    id,
    name,
    sites: [],
    flows: [],
    stations: [],
    lines: [],
    released: [],
    positions: {},
    administrations: {},
    lineSettings: {},
    wagons: {},
  };
}

export function baseDraft(id: string, name: string): Draft {
  return {
    ...emptyDraft(id, name),
    sites: structuredClone([...BASE_SITES]),
    flows: structuredClone([...BASE_FLOWS]),
  };
}

export function placeTemplate(
  draft: Draft,
  template: string,
  station: string,
): Draft {
  const found = TEMPLATES.find((t) => t.id === template);
  if (!found) return draft;
  const site = siteFrom(found, nextId('b', draft.sites), station);
  return { ...draft, sites: [...draft.sites, site] };
}

export function restoreSite(draft: Draft, id: string): Draft {
  const site = BASE_SITES.find((s) => s.id === id);
  if (!site || draft.sites.some((s) => s.id === id)) return draft;
  return { ...draft, sites: [...draft.sites, structuredClone(site)] };
}

function prune(draft: Draft): Draft {
  const has = (ref: PortRef, direction: Direction) =>
    draft.sites.some(
      (s) => s.id === ref.site && s[direction].some((p) => p.id === ref.port),
    );
  return {
    ...draft,
    flows: draft.flows.filter(
      (f) => has(f.from, 'outputs') && has(f.to, 'inputs'),
    ),
  };
}

export function updateSite(
  draft: Draft,
  id: string,
  change: (site: Site) => Site,
): Draft {
  return prune({
    ...draft,
    sites: draft.sites.map((s) => (s.id === id ? change(s) : s)),
  });
}

export function moveSite(draft: Draft, id: string, station: string) {
  return updateSite(draft, id, (s) => ({ ...s, station }));
}

export function removeSite(draft: Draft, id: string) {
  return prune({ ...draft, sites: draft.sites.filter((s) => s.id !== id) });
}

export function setPort(
  draft: Draft,
  ref: PortRef,
  direction: Direction,
  amount: number,
) {
  return updateSite(draft, ref.site, (s) => {
    const known = s[direction].some((p) => p.id === ref.port);
    const ports = known
      ? s[direction].map((p) =>
          p.id === ref.port ? { ...port(p.id, amount) } : p,
        )
      : [...s[direction], port(ref.port, amount)];
    return { ...s, [direction]: ports };
  });
}

export function removePort(draft: Draft, ref: PortRef, direction: Direction) {
  return updateSite(draft, ref.site, (s) => ({
    ...s,
    [direction]: s[direction].filter((p) => p.id !== ref.port),
  }));
}

export function setTown(draft: Draft, id: string, size: TownSize) {
  const { name, needs } = TOWNS[size];
  return updateSite(draft, id, (s) => ({
    ...s,
    name: s.town && s.name === TOWNS[s.town].name ? name : s.name,
    town: size,
    inputs: [
      ...NEED_IDS.map((need) => port(need, needs[need])),
      ...s.inputs.filter((p) => !isNeed(p.id)),
    ],
  }));
}

export function addFlow(
  draft: Draft,
  from: PortRef,
  to: PortRef,
  amount: number,
): Draft {
  const exists = draft.flows.some(
    (f) =>
      f.from.site === from.site &&
      f.from.port === from.port &&
      f.to.site === to.site &&
      f.to.port === to.port,
  );
  if (exists || !accepts(to.port, from.port) || from.site === to.site)
    return draft;
  const flow: Flow = { id: nextId('f', draft.flows), from, to, amount };
  return { ...draft, flows: [...draft.flows, flow] };
}

export function updateFlow(draft: Draft, id: string, change: Partial<Flow>) {
  return {
    ...draft,
    flows: draft.flows.map((f) => (f.id === id ? { ...f, ...change } : f)),
  };
}

export function removeFlow(draft: Draft, id: string): Draft {
  return { ...draft, flows: draft.flows.filter((f) => f.id !== id) };
}

function editRegions(draft: Draft, change: (region: Region) => Region): Draft {
  return draft.regions
    ? { ...draft, regions: draft.regions.map(change) }
    : draft;
}

export function placeRegion(draft: Draft, hub: string, at: Point): Draft {
  return editRegions(draft, (r) => (r.hub === hub ? { ...r, at } : r));
}

export function addStation(
  draft: Draft,
  name: string,
  hub: string | null = null,
): Draft {
  const id = nextId('knoten-', draft.stations);
  const next = { ...draft, stations: [...draft.stations, { id, name }] };
  if (!hub) return next;
  const joined = editRegions(next, (r) =>
    r.hub === hub ? { ...r, stations: [...r.stations, id] } : r,
  );
  return setAdministration(joined, id, draft.administrations[hub] ?? null);
}

export function removeStation(draft: Draft, id: string): Draft {
  if (!draft.stations.some((s) => s.id === id)) return draft;
  if (draft.regions?.some((r) => r.hub === id)) return draft;
  const left = editRegions(draft, (r) => ({
    ...r,
    stations: r.stations.filter((s) => s !== id),
  }));
  return prune({
    ...left,
    positions: without(draft.positions, id),
    administrations: without(draft.administrations, id),
    stations: draft.stations.filter((s) => s.id !== id),
    lines: draft.lines.filter((l) => l.a !== id && l.b !== id),
    sites: draft.sites.filter((s) => s.station !== id),
  });
}

export function placeStation(draft: Draft, id: string, at: Point): Draft {
  return { ...draft, positions: { ...draft.positions, [id]: at } };
}

export function setAdministration(
  draft: Draft,
  id: string,
  railway: Railway | null,
): Draft {
  const others = without(draft.administrations, id);
  return {
    ...draft,
    administrations: railway ? { ...others, [id]: railway } : others,
  };
}

export function addLine(draft: Draft, line: PlannedLine): Draft {
  const id = lineId(line.a, line.b);
  const added = { ...draft, lines: [...draft.lines, line] };
  const of = (d: Draft) => networkOf(d).lines.filter((l) => l.id === id);
  const taken = of(draft).some((l) => l.planned || !l.incomplete);
  const valid = of(added).some((l) => l.planned && !l.incomplete);
  return line.a === line.b || taken || !valid ? draft : added;
}

export function releaseLine(draft: Draft, id: string): Draft {
  const known = BASE_LINES.some((l) => l.id === id && !l.incomplete);
  if (!known || draft.released.includes(id)) return draft;
  return { ...draft, released: [...draft.released, id] };
}

export function restoreLine(draft: Draft, id: string): Draft {
  const next = { ...draft, released: draft.released.filter((r) => r !== id) };
  const working = (d: Draft) =>
    networkOf(d).lines.filter((l) => l.planned && !l.incomplete).length;
  return working(next) === working(draft) ? next : draft;
}

export function removeLine(draft: Draft, id: string): Draft {
  return {
    ...draft,
    lineSettings: without(draft.lineSettings, id),
    lines: draft.lines.filter((l) => lineId(l.a, l.b) !== id),
  };
}

export function setLine(draft: Draft, id: string, change: LineSetting): Draft {
  const setting = { ...draft.lineSettings[id], ...change };
  return { ...draft, lineSettings: { ...draft.lineSettings, [id]: setting } };
}
