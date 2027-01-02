import type { RegionDefinition, StationOperation } from './definition';
import { stopPartners, stopRoutes } from './routes';
import type { LevelData } from '../catalog';
import { distance, location, segment } from './network';

function unique(values: (number | string)[], label: string) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value))
      throw Error('Doppelt vergeben · ' + label + ' ' + value);
    seen.add(value);
  }
}
function checkLines(r: RegionDefinition) {
  const ids = Object.keys(r.places);
  unique([...ids, ...r.borders.map((b) => b.id)], 'Ort');
  const edges = [
    ...r.lines,
    ...r.borders.map((b) => ({ ...b, a: b.id, b: b.via })),
  ];
  unique(
    edges.map((l) => [l.a, l.b].sort().join('~')),
    'Strecke',
  );
  for (const e of edges) {
    if (
      e.a === e.b ||
      !ids.includes(e.b) ||
      (!('via' in e) && !ids.includes(e.a)) ||
      !(e.meters > 0) ||
      !Number.isInteger(e.sections) ||
      e.sections < 1
    )
      throw Error('Ungültige Strecke · ' + e.a + ' – ' + e.b);
  }
}
function checkDuties(r: RegionDefinition, homes: string[]) {
  const numbers = r.distribution.imports.flatMap((t) => [
    t.number,
    t.returnNumber,
  ]);
  for (const [id, line] of Object.entries(r.passengers.lines)) {
    const [path, times] = line.route;
    if (
      path.length < 2 ||
      times.length !== path.length - 1 ||
      times.some((n) => !(n > 0)) ||
      line.stops?.some((stop) => !path.includes(stop))
    )
      throw Error('Ungültige Linie · ' + id);
    distance(r, path);
  }
  for (const d of r.passengers.duties) {
    const line = r.passengers.lines[d.line];
    if (!line || !d.pairs.length) throw Error('Ungültiger Umlauf · ' + d.line);
    const home = line.route[0].at(d.fromEast ? -1 : 0)!;
    if (!homes.includes(home)) throw Error('Fehlendes Heimat-Bw · ' + home);
    for (const [n, out, back] of d.pairs) {
      if (![out, back].every((t) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(t)))
        throw Error('Fahrzeit ungültig · ' + n);
      numbers.push(n, n + 1);
    }
  }
  unique(numbers, 'Zugnummer');
}
function samePath(a: string[], b: string[]) {
  return a.length === b.length && a.every((id, i) => id === b[i]);
}
function checkDistribution(r: RegionDefinition, homes: string[]) {
  const d = r.distribution;
  if (!r.places[d.hub] || !homes.includes(d.hub))
    throw Error('Unbekannter Verteiler · ' + d.hub);
  if (
    [d.importSpeed, d.transferSpeed, d.maxLength, d.maxWagons].some(
      (v) => !(v > 0),
    )
  )
    throw Error('Ungültige Zuggrenzen');
  if (
    [d.wait, d.collectionWindow, d.headway].some(
      (t) => !Number.isFinite(t) || t < 0,
    )
  )
    throw Error('Ungültige Übergabezeit');
  validatePaths(r);
  validateImports(r, homes);
}
function validateImports(r: RegionDefinition, homes: string[]) {
  const d = r.distribution;
  for (const train of d.imports) {
    if (
      !Number.isInteger(train.returnNumber) ||
      train.returnNumber <= 0 ||
      train.path.at(-1) !== d.hub ||
      !homes.includes(train.path[0]) ||
      !r.borders.some((b) => b.id === train.path[0])
    )
      throw Error('Ungültige Einfuhr · ' + train.number);
    distance(r, train.path);
  }
}
function validatePlaces(r: RegionDefinition) {
  for (const [id, p] of Object.entries(r.places)) {
    if (!Number.isInteger(p.tracks) || p.tracks < 1 || !(p.dwell >= 0))
      throw Error('Ungültige Gegenstelle · ' + id);
    const plan = p.economy;
    if (plan.kind === 'town') {
      if (plan.profile.id !== id || !plan.profile.external)
        throw Error('Abweichendes Ortsprofil · ' + id);
      continue;
    }
    unique(
      plan.sites.map((s) => s.id),
      'Betrieb',
    );
    for (const [commodity, site] of Object.entries(plan.exchange)) {
      if (
        !plan.sites
          .find((s) => s.id === site)
          ?.stores.some((x) => x.commodity === commodity)
      )
        throw Error('Fehlendes Übergabelager · ' + site + ' ' + commodity);
    }
  }
}
function validateStores(r: RegionDefinition) {
  const { hub, stores, imports } = r.distribution;
  const plan = r.places[hub].economy;
  if (plan.kind !== 'sites' && imports.length)
    throw Error('Fehlende Betriebe im Verteiler · ' + hub);
  if (plan.kind !== 'sites') return;
  const goods = new Set<string>();
  for (const id of stores) {
    const site = plan.sites.find((s) => s.id === id);
    if (!site) throw Error('Fehlendes Umschlaglager · ' + id);
    for (const x of site.stores)
      if (x.role === 'output') goods.add(x.commodity);
  }
  for (const train of imports)
    for (const [item, , count] of train.lots)
      if (!goods.has(item) || !Number.isInteger(count) || count <= 0)
        throw Error('Ungültige Einfuhrware · ' + item);
}
export function validateDefinition(r: RegionDefinition) {
  validatePlaces(r);

  checkLines(r);
  const homes = r.depots.map((b) => b.home);
  unique(homes, 'Bahnbetriebswerk');
  for (const b of r.depots) {
    location(r, b.home);
    for (const shift of b.shifts ?? [])
      if (shift.role === 'goods') segment(r, b.home, shift.to);
    for (const reserve of b.reserves ?? [])
      if (
        !(reserve.per > 0) ||
        reserve.groups.some(([, ids]) => ids.some((id) => !homes.includes(id)))
      )
        throw Error('Ungültige Reserve · ' + b.home);
  }
  checkDuties(r, homes);
  checkDistribution(r, homes);
  validateStores(r);
}
export function validateStation(
  r: RegionDefinition,
  l: LevelData,
  op: StationOperation,
) {
  const { id } = l;
  validateConnections(r, l);
  if ((id === r.distribution.hub) !== !!op.receiving)
    throw Error('Verteilergleise prüfen · ' + id);
  if (op.transferStop) validateStop(r, l, op);
  if (op.partners?.some((p) => !r.places[p]))
    throw Error('Unbekannte Gegenstelle · ' + id);
  if (
    (op.service.kind === 'manual') !==
    l.duties.some((d) => d.kind === 'manual')
  )
    throw Error('Zugdienst prüfen · ' + id);
}
function validateStop(r: RegionDefinition, l: LevelData, op: StationOperation) {
  const d = r.distribution;
  const paths = stopRoutes(d, l.id);
  if (
    !l.stock.transfer ||
    !l.station.freightTrackIds.length ||
    d.paths[l.id]?.length !== 1 ||
    paths.some((p) => p.length > 2)
  )
    throw Error('Fehlende oder ungültige Übergabegruppe · ' + l.id);
  for (const id of stopPartners(d, l.id))
    if (
      !op.partners?.includes(id) ||
      !l.links.connections.some((c) => c.neighbour === id)
    )
      throw Error('Fehlender Übergabepartner · ' + id);
}
function validateConnections(r: RegionDefinition, l: LevelData) {
  const { id } = l;
  const adjacent = r.lines
    .filter((e) => e.a === id || e.b === id)
    .map((e) => (e.a === id ? e.b : e.a));
  for (const b of r.borders) if (b.via === id) adjacent.push(b.id);
  const links = l.links.connections;
  for (const to of adjacent)
    if (!links.some((c) => c.neighbour === to))
      throw Error('Fehlender Anschluss · ' + id + ' – ' + to);
  for (const c of links) {
    const line = segment(r, id, c.neighbour);
    if (
      line.meters !== c.segment.meters ||
      line.sections !== c.segment.sections
    )
      throw Error('Abweichender Streckenblock · ' + id + ' – ' + c.neighbour);
  }
}

function validateAlternatives(r: RegionDefinition) {
  const d = r.distribution;
  unique(
    (d.alternatives ?? []).map((p) => p.join('~')),
    'Ausweichweg',
  );
  for (const path of d.alternatives ?? []) {
    const to = path.at(-1);
    if (
      !to ||
      !d.paths[to] ||
      path.some((id) => !d.paths[id]) ||
      samePath(d.paths[to], path)
    )
      throw Error('Ungültiger Ausweichweg · ' + path.join(' – '));
    unique([d.hub, ...path], 'Übergabehalt');
    distance(r, [d.hub, ...path]);
  }
}
function validatePaths(r: RegionDefinition) {
  const d = r.distribution;
  validateAlternatives(r);
  for (const [to, path] of Object.entries(d.paths)) {
    if (path.at(-1) !== to) throw Error('Falsches Übergabeziel · ' + to);
    if (
      path.some(
        (id, i) => d.paths[id] && !samePath(d.paths[id], path.slice(0, i + 1)),
      )
    )
      throw Error('Widersprüchliche Übergabewege · ' + to);
    unique([d.hub, ...path], 'Übergabehalt');
    distance(r, [d.hub, ...path]);
    for (const id of path)
      if (
        !r.places[id]?.yard?.tracks.some(
          (t) => t.roles.includes('receive') && t.length > 0,
        )
      )
        throw Error('Fehlendes Empfangsgleis · ' + id);
  }
}
