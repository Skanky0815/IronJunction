import { commodityName } from '../../shared/commodity-name';
import type { Analysis, FlowResult, PortBalance } from './analysis';
import { accepts } from '../../shared/needs';
import { RELEASE_NAMES, releaseOf } from './goods';
import { portName, portOf, rounded, SPARE_PARTS, type Site } from './model';
import { tonnes } from '../../ui/ledger/format';

export type WarningKind =
  | 'lost-station'
  | 'unreachable'
  | 'missing-supplier'
  | 'uncovered'
  | 'surplus'
  | 'trimmed'
  | 'bottleneck'
  | 'route-lost'
  | 'no-wagon'
  | 'release'
  | 'ramp'
  | 'portal';
export type Warning = {
  kind: WarningKind;
  hint: boolean;
  text: string;
  site?: string;
};

function warning(
  kind: WarningKind,
  text: string,
  site?: Site,
  hint = false,
): Warning {
  return { kind, hint, text, ...(site ? { site: site.id } : {}) };
}

function inputWarning(p: PortBalance, all: PortBalance[]) {
  const supplied = all.some(
    (o) =>
      o.direction === 'outputs' &&
      accepts(p.port.id, o.port.id) &&
      o.port.amount > 0,
  );
  const need = `${p.site.name}: ${tonnes(p.open)} ${portName(p.port)}/Tag`;
  const hint = p.port.id === SPARE_PARTS;
  return supplied
    ? warning('uncovered', `${need} ungedeckt`, p.site, hint)
    : warning(
        'missing-supplier',
        `${need} ungedeckt, kein Lieferant im Entwurf`,
        p.site,
        hint,
      );
}

function portWarnings({ ports }: Analysis) {
  return ports
    .filter((p) => p.open > 0)
    .map((p) =>
      p.direction === 'inputs'
        ? inputWarning(p, ports)
        : warning(
            'surplus',
            `${p.site.name}: ${tonnes(p.open)} ${portName(p.port)}/Tag ohne Ziel`,
            p.site,
          ),
    );
}

function requested(f: FlowResult, all: FlowResult[]) {
  if (!f.route) return 0;
  const need = portOf(f.to, 'inputs', f.flow.to.port)!.amount;
  const others = all
    .filter(
      (o) => o !== f && o.to === f.to && o.flow.to.port === f.flow.to.port,
    )
    .reduce((sum, o) => sum + o.assigned, 0);
  return Math.max(f.assigned, Math.min(f.flow.amount, need - others));
}

function lacking({ site, port }: PortBalance, flows: FlowResult[]) {
  const wanted = flows
    .filter((f) => f.from === site && f.port.id === port.id)
    .reduce((sum, f) => sum + requested(f, flows), 0);
  return rounded(wanted - port.amount);
}

function bottlenecks({ ports, flows }: Analysis) {
  return ports
    .filter((p) => p.direction === 'outputs')
    .flatMap((p) => {
      const missing = lacking(p, flows);
      if (missing <= 0) return [];
      const { site, port } = p;
      const wanted = tonnes(port.amount + missing);
      return [
        warning(
          'bottleneck',
          `${site.name} reicht nicht: ${wanted} ${portName(port)}/Tag angefordert, ${tonnes(port.amount)} möglich, es fehlen ${tonnes(missing)}`,
          site,
        ),
      ];
    });
}

function flowWarnings(f: FlowResult, all: FlowResult[]): Warning[] {
  const name = `${portName(f.port)} ${f.from.name} → ${f.to.name}`;
  if (!f.route)
    return [warning('unreachable', `${name}: nicht erreichbar`, f.to)];
  const found: Warning[] = [];
  if (f.routeLost)
    found.push(
      warning(
        'route-lost',
        `${name}: gewählter Weg besteht nicht mehr, kürzester Weg gilt`,
        f.from,
      ),
    );
  if (f.assigned < f.flow.amount && requested(f, all) <= f.assigned)
    found.push(
      warning(
        'trimmed',
        `${name}: ${tonnes(f.flow.amount)} gewünscht, nur ${tonnes(f.assigned)} benötigt`,
        f.from,
      ),
    );
  return found;
}

function goodsWarnings({ flows }: Analysis) {
  return [...new Set(flows.map((f) => f.commodity))].flatMap((id) => {
    const name = commodityName(id);
    const wagon = flows.find((f) => f.commodity === id)?.wagon;
    const release = releaseOf(id);
    return [
      ...(wagon
        ? []
        : [warning('no-wagon', `${name}: keine passende Wagenbauart`)]),
      ...(release === 'regular'
        ? []
        : [
            warning(
              'release',
              `${name}: ${RELEASE_NAMES[release]}, Verladung fehlt im Spiel`,
              undefined,
              true,
            ),
          ]),
    ];
  });
}

function siteWarnings(sites: Site[], analysis: Analysis) {
  const stations = new Map(analysis.network.stations.map((s) => [s.id, s]));
  const ramps = new Set(
    sites.filter((s) => s.ramp === 'provides').map((s) => s.station),
  );
  return sites.flatMap((site) => {
    const station = stations.get(site.station);
    if (!station)
      return [
        warning('lost-station', `${site.name}: Station fehlt im Netz`, site),
      ];
    if (site.ramp !== 'needs' || ramps.has(site.station)) return [];
    return [
      warning(
        'ramp',
        `${site.name}: In ${station.name} fehlt eine Landrampe`,
        site,
      ),
    ];
  });
}

function lineWarnings({ network }: Analysis) {
  const name = (id: string) =>
    network.stations.find((s) => s.id === id)?.name ?? id;
  return network.lines
    .filter((l) => l.planned && l.incomplete)
    .map((l) =>
      warning(
        'portal',
        `Strecke ${name(l.a)} – ${name(l.b)}: freies Portal fehlt, kein Verkehr`,
      ),
    );
}

export function warningsOf(sites: Site[], analysis: Analysis): Warning[] {
  const all = [
    ...siteWarnings(sites, analysis),
    ...lineWarnings(analysis),
    ...bottlenecks(analysis),
    ...analysis.flows.flatMap((f) => flowWarnings(f, analysis.flows)),
    ...portWarnings(analysis),
    ...goodsWarnings(analysis),
  ];
  return [...all.filter((w) => !w.hint), ...all.filter((w) => w.hint)];
}
