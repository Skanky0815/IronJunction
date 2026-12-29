import { commodityName } from '../../shared/commodity-name';
import type { Railway } from '../../shared/railways';
import type { Commodity } from '../../shared/types';
import { isNeed } from '../../shared/needs';
import type { TownSize } from '../../shared/towns';

export const SPARE_PARTS = 'Ersatzteile';

export type Direction = 'inputs' | 'outputs';
export type Port = {
  id: string;
  commodity: Commodity;
  amount: number;
  assumed?: boolean;
};
export type Ramp = 'needs' | 'provides';
export type Site = {
  id: string;
  name: string;
  icon: Commodity;
  station: string;
  inputs: Port[];
  outputs: Port[];
  source?: string;
  counterpart?: boolean;
  ramp?: Ramp;
  town?: TownSize;
};
export type PortRef = { site: string; port: string };
export type Flow = {
  id: string;
  from: PortRef;
  to: PortRef;
  amount: number;
  route?: string[];
};
export type Point = { x: number; y: number };
export type LineKind = 'main' | 'branch';
export type PlannedStation = { id: string; name: string };
export type PlannedLine = {
  a: string;
  b: string;
  meters: number;
  portals?: string[];
};
export type Portal = {
  id: string;
  station: string;
  name: string;
  freight: boolean;
};
export type PortalState = Portal & { line: string | null };
export type LineSetting = { kind?: LineKind; closed?: boolean };
export type Region = {
  hub: string;
  name: string;
  at: Point;
  stations: string[];
};
export type Draft = {
  id: string;
  name: string;
  standalone?: boolean;
  regions?: Region[];
  sites: Site[];
  flows: Flow[];
  stations: PlannedStation[];
  lines: PlannedLine[];
  released: string[];
  positions: Record<string, Point>;
  administrations: Record<string, Railway>;
  lineSettings: Record<string, LineSetting>;
  wagons: Partial<Record<Commodity, string>>;
};

export type StationKind = 'playable' | 'virtual' | 'planned';
export type StationNode = Point & {
  id: string;
  name: string;
  kind: StationKind;
  administration: Railway | null;
};
export type Line = {
  id: string;
  a: string;
  b: string;
  meters: number;
  kind: LineKind;
  freight: boolean;
  incomplete: boolean;
  planned: boolean;
  closed: boolean;
};
export type PlanNetwork = {
  stations: StationNode[];
  lines: Line[];
  portals: PortalState[];
};
export type Step = { line: string; from: string; to: string };

export type SiteStatus = 'existing' | 'counterpart' | 'moved' | 'planned';

export function siteStatus(site: Site): SiteStatus {
  if (!site.source) return 'planned';
  if (site.source !== site.station) return 'moved';
  return site.counterpart ? 'counterpart' : 'existing';
}

export function lineId(a: string, b: string) {
  return a < b ? `${a}~${b}` : `${b}~${a}`;
}

export function rounded(value: number) {
  return Math.round(value * 1000) / 1000;
}

export function portOf(site: Site, direction: Direction, id: string) {
  return site[direction].find((p) => p.id === id);
}

export function portName(port: Port) {
  return port.id === SPARE_PARTS || isNeed(port.id)
    ? port.id
    : commodityName(port.commodity);
}
