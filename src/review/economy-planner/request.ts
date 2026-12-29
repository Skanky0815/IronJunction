import { analyse, type Analysis } from './analysis';
import { limitsOutput } from './base-sites';
import { addFlow, updateFlow } from './draft';
import {
  rounded,
  type Draft,
  type Port,
  type PortRef,
  type Site,
} from './model';
import { accepts } from '../../shared/needs';
import { routesBetween } from './routes';

const EPSILON = 1e-3;

export type Shortage = {
  site: Site;
  port: Port;
  missing: number;
  suppliers: Site[];
};
type Visit = (site: Site, port: Port, need: number) => void;

function incoming({ flows }: Analysis, site: Site, port: Port) {
  return flows.filter((f) => f.to.id === site.id && f.flow.to.port === port.id);
}

function covered(analysis: Analysis, site: Site, port: Port) {
  return incoming(analysis, site, port).reduce((sum, f) => sum + f.assigned, 0);
}

function workload({ ports }: Analysis, site: Site) {
  const shares = ports
    .filter((p) => p.site.id === site.id && p.direction === 'outputs')
    .map((p) => (p.port.amount ? p.assigned / p.port.amount : 0));
  return Math.max(0, ...shares);
}

function walkChain(
  read: () => Analysis,
  target: Site,
  wanted: string,
  visit: Visit,
) {
  const done = new Map<string, number>();
  const walk = (site: Site, share: number, path: string[]) => {
    if (path.includes(site.id)) return;
    if ((done.get(site.id) ?? 0) >= share - EPSILON) return;
    done.set(site.id, share);
    const inputs = site.inputs.filter((p) =>
      path.length ? limitsOutput(site, p) : p.id === wanted,
    );
    for (const port of inputs) visit(site, port, port.amount * share);
    const sources = inputs.flatMap((p) => incoming(read(), site, p));
    for (const { from } of sources)
      walk(from, workload(read(), from), [...path, site.id]);
  };
  walk(target, 1, []);
}

export function chainShortages(
  analysis: Analysis,
  target: Site,
  wanted: string,
): Shortage[] {
  const found = new Map<string, Shortage>();
  walkChain(
    () => analysis,
    target,
    wanted,
    (site, port, need) => {
      const missing = rounded(need - covered(analysis, site, port));
      if (missing <= EPSILON) return;
      const suppliers = [
        ...new Set(
          incoming(analysis, site, port)
            .filter((f) => f.route)
            .map((f) => f.from),
        ),
      ];
      found.set(`${site.id}:${port.id}`, { site, port, missing, suppliers });
    },
  );
  return [...found.values()];
}

function distance({ network }: Analysis, from: Site, to: Site) {
  if (from.station === to.station) return 0;
  const [route] = routesBetween(network, from.station, to.station);
  if (!route) return Infinity;
  const meters = new Map(network.lines.map((l) => [l.id, l.meters]));
  return route.reduce((sum, s) => sum + meters.get(s.line)!, 0);
}

const sameRef = (a: PortRef, b: PortRef) =>
  a.site === b.site && a.port === b.port;

function suppliers(analysis: Analysis, site: Site, port: Port): PortRef[] {
  const linked = incoming(analysis, site, port);
  const others = analysis.ports
    .filter(
      (p) =>
        p.direction === 'outputs' &&
        accepts(port.id, p.port.id) &&
        p.port.amount > 0 &&
        p.site.id !== site.id,
    )
    .map((p) => ({
      ref: { site: p.site.id, port: p.port.id },
      far: distance(analysis, p.site, site),
    }))
    .filter(
      (s) =>
        s.far < Infinity && !linked.some((f) => sameRef(f.flow.from, s.ref)),
    )
    .sort((a, b) => a.far - b.far);
  return [
    ...linked.filter((f) => f.route).map((f) => f.flow.from),
    ...others.map((s) => s.ref),
  ];
}

class Request {
  analysis: Analysis;
  constructor(public draft: Draft) {
    this.analysis = analyse(draft);
  }
  private find(source: PortRef, site: Site, port: Port) {
    return incoming(this.analysis, site, port).find((f) =>
      sameRef(f.flow.from, source),
    );
  }
  private wish(source: PortRef, site: Site, port: Port, amount: number) {
    const known = this.find(source, site, port);
    const tonnes = rounded(amount);
    const to = { site: site.id, port: port.id };
    this.draft = known
      ? updateFlow(this.draft, known.flow.id, { amount: tonnes })
      : addFlow(this.draft, source, to, tonnes);
    this.analysis = analyse(this.draft);
  }
  private draw(source: PortRef, site: Site, port: Port, need: number) {
    const before = this.draft;
    const linked = !!this.find(source, site, port);
    const missing = need - covered(this.analysis, site, port);
    const assigned = this.find(source, site, port)?.assigned ?? 0;
    this.wish(source, site, port, assigned + missing);
    const got = this.find(source, site, port)?.assigned ?? 0;
    if (got > 0 || linked) return this.wish(source, site, port, got);
    this.draft = before;
    this.analysis = analyse(before);
  }
  cover: Visit = (site, port, need) => {
    const open = () => need - covered(this.analysis, site, port);
    if (open() <= EPSILON) return;
    const sources = suppliers(this.analysis, site, port);
    for (const source of sources)
      if (open() > EPSILON) this.draw(source, site, port, need);
    if (open() <= EPSILON || !sources.length) return;
    const assigned = this.find(sources[0], site, port)?.assigned ?? 0;
    this.wish(sources[0], site, port, assigned + open());
  };
}

export function requestMaximum(
  draft: Draft,
  id: string,
  wanted: string,
): Draft {
  const site = draft.sites.find((s) => s.id === id);
  if (!site) return draft;
  const request = new Request(draft);
  walkChain(() => request.analysis, site, wanted, request.cover);
  return request.draft;
}
