import { supplierIds } from '../../shared/railways';
import { isCommodity } from './goods';
import { accepts, isNeed } from '../../shared/needs';
import { port } from './templates';
import { TOWN_SIZES } from '../../shared/towns';
import { baseStations } from './base-network';
import {
  SPARE_PARTS,
  type Draft,
  type Flow,
  type LineSetting,
  type PlannedLine,
  type Point,
  type Port,
  type Region,
  type PortRef,
  type Site,
} from './model';

export const DRAFT_FORMAT = 'ironjunction-wirtschaftsplan';
export const DRAFT_VERSION = 1;

type Data = Record<string, unknown>;

function fail(what: string): never {
  throw Error(`Ungültiger Entwurf: ${what}.`);
}
function record(value: unknown, what: string): Data {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(what);
  return value as Data;
}
function list<T>(value: unknown, what: string, read: (v: Data) => T): T[] {
  if (!Array.isArray(value)) fail(what);
  return value.map((v) => read(record(v, what)));
}
function text(value: unknown, what: string) {
  if (typeof value !== 'string' || !value || value.length > 200) fail(what);
  return value;
}
function quantity(value: unknown, what: string) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
    fail(what);
  return value;
}
function unique(ids: string[], what: string) {
  if (new Set(ids).size !== ids.length) fail(what + ' doppelt');
}
function entries<T>(value: unknown, what: string, read: (v: unknown) => T) {
  return Object.fromEntries(
    Object.entries(record(value, what)).map(([k, v]) => [k, read(v)]),
  );
}

function readPort(p: Data): Port {
  const { commodity } = p;
  if (!isCommodity(commodity)) fail(`unbekannte Ware ${String(commodity)}`);
  const id = text(p.id, 'Warenplatz');
  const known = isCommodity(id) || id === SPARE_PARTS || isNeed(id);
  if (!known || port(id, 0).commodity !== commodity) fail('Warenplatz');
  const amount = quantity(p.amount, 'Tagesmenge');
  return {
    id,
    commodity,
    amount,
    ...(p.assumed === true && { assumed: true }),
  };
}

function readSite(s: Data): Site {
  const { icon, ramp } = s;
  const town = TOWN_SIZES.find((t) => t === s.town);
  if (!isCommodity(icon)) fail('Betriebssymbol');
  const inputs = list(s.inputs, 'Eingänge', readPort);
  const outputs = list(s.outputs, 'Ausgänge', readPort);
  if (outputs.some((p) => isNeed(p.id))) fail('Bedarf als Ausgang');
  for (const ports of [inputs, outputs])
    unique(
      ports.map((p) => p.id),
      'Ware je Betrieb',
    );
  return {
    id: text(s.id, 'Betriebskennung'),
    name: text(s.name, 'Betriebsname'),
    icon,
    station: text(s.station, 'Station des Betriebs'),
    inputs,
    outputs,
    ...(s.source !== undefined && { source: text(s.source, 'Herkunft') }),
    ...(s.counterpart === true && { counterpart: true }),
    ...((ramp === 'needs' || ramp === 'provides') && { ramp }),
    ...(town && { town }),
  };
}

function readRef(value: unknown): PortRef {
  const ref = record(value, 'Warenlauf');
  return {
    site: text(ref.site, 'Betrieb im Warenlauf'),
    port: text(ref.port, 'Ware im Warenlauf'),
  };
}

function readFlow(f: Data): Flow {
  const { route } = f;
  if (route !== undefined && !Array.isArray(route)) fail('Weg');
  return {
    id: text(f.id, 'Warenlauf'),
    from: readRef(f.from),
    to: readRef(f.to),
    amount: quantity(f.amount, 'Menge im Warenlauf'),
    ...(route && { route: route.map((l) => text(l, 'Weg')) }),
  };
}

function names(value: unknown, what: string) {
  if (!Array.isArray(value)) fail(what);
  return value.map((v) => text(v, what));
}

function readLine(l: Data): PlannedLine {
  return {
    a: text(l.a, 'Strecke'),
    b: text(l.b, 'Strecke'),
    meters: quantity(l.meters, 'Streckenlänge'),
    ...(l.portals !== undefined && { portals: names(l.portals, 'Portale') }),
  };
}

function readPoint(value: unknown): Point {
  const { x, y } = record(value, 'Position');
  return { x: quantity(x, 'Position'), y: quantity(y, 'Position') };
}

function readRegion(r: Data): Region {
  return {
    hub: text(r.hub, 'Land'),
    name: text(r.name, 'Name des Landes'),
    at: readPoint(r.at),
    stations: names(r.stations, 'Orte des Landes'),
  };
}

function checkRegions({ regions = [], stations }: Draft) {
  const known = new Set(stations.map((s) => s.id));
  const members = regions.flatMap((r) => r.stations);
  unique(members, 'Ort eines Landes');
  if (members.some((id) => !known.has(id))) fail('Land ohne Station');
  if (regions.some((r) => !r.stations.includes(r.hub))) fail('Hauptstadt');
}

function readRailway(value: unknown) {
  return supplierIds.find((id) => id === value) ?? fail('Bahnverwaltung');
}

function readSetting(value: unknown): LineSetting {
  const { kind, closed } = record(value, 'Streckenangabe');
  return {
    ...((kind === 'main' || kind === 'branch') && { kind }),
    ...(typeof closed === 'boolean' && { closed }),
  };
}

function checkReferences(draft: Draft) {
  unique(
    draft.sites.map((s) => s.id),
    'Betriebskennung',
  );
  unique(
    draft.flows.map((f) => f.id),
    'Warenlauf',
  );
  const stations = [...baseStations(draft), ...draft.stations].map((s) => s.id);
  unique(stations, 'Stationskennung');
  const has = (ref: PortRef, side: 'inputs' | 'outputs') =>
    draft.sites.some(
      (s) => s.id === ref.site && s[side].some((p) => p.id === ref.port),
    );
  for (const f of draft.flows)
    if (
      !has(f.from, 'outputs') ||
      !has(f.to, 'inputs') ||
      !accepts(f.to.port, f.from.port)
    )
      fail(`Warenlauf ${f.id} ohne passenden Betrieb`);
  for (const l of draft.lines)
    if (l.a === l.b || !stations.includes(l.a) || !stations.includes(l.b))
      fail('Strecke ohne Station');
  checkRegions(draft);
  return draft;
}

export function readDraft(value: unknown): Draft {
  const d = record(value, 'Inhalt');
  return checkReferences({
    id: text(d.id, 'Kennung'),
    name: text(d.name, 'Name'),
    ...(d.standalone === true && { standalone: true }),
    ...(d.regions !== undefined && {
      regions: list(d.regions, 'Länder', readRegion),
    }),
    sites: list(d.sites, 'Betriebe', readSite),
    flows: list(d.flows, 'Warenläufe', readFlow),
    stations: list(d.stations, 'Stationen', (s) => ({
      id: text(s.id, 'Station'),
      name: text(s.name, 'Stationsname'),
    })),
    lines: list(d.lines, 'Strecken', readLine),
    released: names(d.released ?? [], 'Gelöste Strecken'),
    positions: entries(d.positions, 'Positionen', readPoint),
    administrations: entries(
      d.administrations ?? {},
      'Bahnverwaltungen',
      readRailway,
    ),
    lineSettings: entries(d.lineSettings, 'Streckenangaben', readSetting),
    wagons: entries(d.wagons, 'Wagenwahl', (w) => text(w, 'Wagenwahl')),
  });
}

export function exportDraft(draft: Draft) {
  const file = { format: DRAFT_FORMAT, version: DRAFT_VERSION, draft };
  return JSON.stringify(file, null, 2) + '\n';
}

function parse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    throw Error('Die Datei enthält kein gültiges JSON.');
  }
}

export function importDraft(json: string): Draft {
  const file = record(parse(json), 'Inhalt');
  if (file.format !== DRAFT_FORMAT)
    throw Error('Die Datei ist kein Entwurf des Wirtschaftsplaners.');
  if (file.version !== DRAFT_VERSION)
    throw Error(
      `Entwurfsversion ${String(file.version)} wird nicht unterstützt, erwartet wird ${DRAFT_VERSION}.`,
    );
  return readDraft(file.draft);
}
