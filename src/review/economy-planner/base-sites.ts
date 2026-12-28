import { stationLevels, type LevelData } from '../../levels/catalog';
import { NEIGHBOURS } from '../../levels/network/rail-network';
import type {
  IndustryConfig,
  StoreConfig,
} from '../../simulation/industry-config';
import {
  rounded,
  SPARE_PARTS,
  type Direction,
  type Flow,
  type Port,
  type Site,
} from './model';

const DEPOT = 'bw';
const DEPOT_COAL_PER_DAY = 10;

function openHours(config: IndustryConfig) {
  return config.hours.reduce((sum, [from, to]) => sum + to - from, 0);
}

function dailyAmount(config: IndustryConfig, store: StoreConfig) {
  const side = store.role === 'input' ? 'inputs' : 'outputs';
  const perHour = config.recipes.flatMap((r) =>
    r[side]
      .filter((f) => f.commodity === store.commodity)
      .map((f) => (f.amount * 3600) / r.duration),
  );
  return rounded(perHour.reduce((a, b) => a + b, 0) * openHours(config));
}

function portsOf(config: IndustryConfig, direction: Direction): Port[] {
  const role = direction === 'inputs' ? 'input' : 'output';
  return config.stores
    .filter((s) => s.role === role)
    .map((s) => {
      const assumed = config.id === DEPOT;
      return {
        id: s.commodity,
        commodity: s.commodity,
        amount: assumed ? DEPOT_COAL_PER_DAY : dailyAmount(config, s),
        ...(assumed ? { assumed } : {}),
      };
    });
}

function localSite(level: LevelData, config: IndustryConfig): Site {
  const ramp = /rampe/i.test(config.name) ? { ramp: 'provides' as const } : {};
  return {
    id: `${level.id}/${config.id}`,
    name: config.name,
    icon: config.stores[0].commodity,
    station: level.id,
    source: level.id,
    inputs: portsOf(config, 'inputs'),
    outputs: portsOf(config, 'outputs'),
    ...ramp,
  };
}

function externals(level: LevelData) {
  return [...level.sites.filter((s) => s.external), ...(level.partners ?? [])];
}

const localSites = stationLevels.flatMap((level) =>
  level.sites.filter((s) => !s.external).map((s) => localSite(level, s)),
);

function looseInputs(level: LevelData, config: IndustryConfig) {
  const working = config.recipes
    .filter((r) => r.outputs.length)
    .flatMap((r) => r.inputs.map((i) => i.commodity));
  return config.stores
    .filter((s) => s.role === 'input' && !working.includes(s.commodity))
    .map((s) => `${level.id}/${config.id}:${s.commodity}`);
}

const looseIds = new Set(
  stationLevels.flatMap((level) =>
    level.sites.flatMap((s) => looseInputs(level, s)),
  ),
);

export function limitsOutput(site: Site, port: Port) {
  if (site.counterpart || port.id === SPARE_PARTS) return false;
  return port.amount > 0 && !looseIds.has(`${site.id}:${port.id}`);
}

function strongest(ports: Port[]) {
  const best = new Map<string, Port>();
  for (const port of ports)
    if (port.amount > (best.get(port.id)?.amount ?? 0)) best.set(port.id, port);
  return [...best.values()];
}

function missingPorts(station: string, direction: Direction) {
  const configs = stationLevels
    .flatMap(externals)
    .filter((c) => c.id === station);
  const known = localSites
    .filter((s) => s.station === station)
    .flatMap((s) => s[direction])
    .filter((p) => p.amount > 0)
    .map((p) => p.id);
  return strongest(configs.flatMap((c) => portsOf(c, direction))).filter(
    (p) => !known.includes(p.id),
  );
}

function counterpart(station: string): Site[] {
  const inputs = missingPorts(station, 'inputs');
  const outputs = missingPorts(station, 'outputs');
  const first = [...outputs, ...inputs][0];
  if (!first) return [];
  return [
    {
      id: `${station}/gegenbetrieb`,
      name: `${NEIGHBOURS[station].name} · Gegenbetrieb`,
      icon: first.commodity,
      station,
      source: station,
      counterpart: true,
      inputs,
      outputs,
    },
  ];
}

export const BASE_SITES: readonly Site[] = [
  ...localSites,
  ...Object.keys(NEIGHBOURS).flatMap(counterpart),
];

type End = { site: string; port: Port };

function ends(station: string, direction: Direction): End[] {
  return BASE_SITES.filter((s) => s.station === station).flatMap((s) =>
    s[direction].map((port) => ({ site: s.id, port })),
  );
}

function candidates() {
  return stationLevels.flatMap((level) =>
    externals(level).flatMap((partner) => {
      const offers = (from: string, to: string) =>
        ends(from, 'outputs').flatMap((source) =>
          ends(to, 'inputs')
            .filter((target) => target.port.id === source.port.id)
            .map((target) => ({ source, target })),
        );
      const traded = new Set(partner.stores.map((s) => s.commodity));
      return [
        ...offers(partner.id, level.id),
        ...offers(level.id, partner.id),
      ].filter(({ source }) => traded.has(source.port.commodity));
    }),
  );
}

function existingFlows(): Flow[] {
  const left = new Map<Port, number>();
  const rest = (port: Port) => left.get(port) ?? port.amount;
  const flows: Flow[] = [];
  for (const { source, target } of candidates()) {
    const amount = rounded(Math.min(rest(source.port), rest(target.port)));
    if (amount <= 0) continue;
    left.set(source.port, rest(source.port) - amount);
    left.set(target.port, rest(target.port) - amount);
    flows.push({
      id: `f${flows.length + 1}`,
      from: { site: source.site, port: source.port.id },
      to: { site: target.site, port: target.port.id },
      amount,
    });
  }
  return flows;
}

export const BASE_FLOWS: readonly Flow[] = existingFlows();
