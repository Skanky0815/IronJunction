import type { Commodity } from '../../shared/types';
import type { Analysis, FlowResult } from './analysis';
import { limitsOutput } from './base-sites';
import { goodsOf, isNeed, type GoodsId } from '../../shared/needs';
import { rounded, type Port, type Site } from './model';

export const DAY_START = 6;
export const DAY_END = 18;

export type DayInput = {
  port: Port;
  delivered: number;
  used: number;
  missing: number;
  left: number;
  parts: { commodity: Commodity; share: number }[];
};
export type DayOutput = {
  port: Port;
  produced: number;
  shipped: number;
  left: number;
};
export type SiteDay = {
  site: Site;
  factor: number;
  limits: Port[];
  inputs: DayInput[];
  outputs: DayOutput[];
};
export type GoodsDay = {
  commodity: GoodsId;
  produced: number;
  used: number;
  missing: number;
  left: number;
};
export type Day = { sites: SiteDay[]; goods: GoodsDay[] };

const EPSILON = 1e-6;
const ROUNDS = 500;

type Amounts = Map<string, number>;
const key = (site: string, port: string) => `${site}\n${port}`;

function add(amounts: Amounts, id: string, value: number) {
  amounts.set(id, (amounts.get(id) ?? 0) + value);
}

function required(site: Site) {
  return site.outputs.some((p) => p.amount > 0)
    ? site.inputs.filter((p) => limitsOutput(site, p))
    : [];
}

function ship(flows: FlowResult[], factors: Amounts) {
  const shipped: Amounts = new Map();
  const delivered: Amounts = new Map();
  const parts: Amounts = new Map();
  for (const { flow, from, to, port, assigned } of flows) {
    const source = key(from.id, port.id);
    const made = port.amount * (factors.get(from.id) ?? 1);
    const amount = Math.min(assigned, made - (shipped.get(source) ?? 0));
    add(shipped, source, amount);
    const target = key(to.id, flow.to.port);
    add(delivered, target, amount);
    add(parts, key(target, port.commodity), amount);
  }
  return { shipped, delivered, parts };
}

function supplied(site: Site, port: Port, delivered: Amounts) {
  return Math.min(1, (delivered.get(key(site.id, port.id)) ?? 0) / port.amount);
}

function settle(sites: Site[], flows: FlowResult[]) {
  const factors: Amounts = new Map(sites.map((s) => [s.id, 1]));
  let goods = ship(flows, factors);
  for (let round = 0, moved = true; moved && round < ROUNDS; round++) {
    moved = false;
    for (const site of sites) {
      const shares = required(site).map((p) =>
        supplied(site, p, goods.delivered),
      );
      const factor = Math.min(1, ...shares);
      if (Math.abs(factor - factors.get(site.id)!) > EPSILON) moved = true;
      factors.set(site.id, factor);
    }
    goods = ship(flows, factors);
  }
  return { factors, ...goods };
}

type Result = ReturnType<typeof settle>;

function partsOf(site: Site, port: Port, { parts, delivered }: Result) {
  const target = key(site.id, port.id);
  const total = delivered.get(target) ?? 0;
  return goodsOf(port).flatMap((commodity) => {
    const amount = parts.get(key(target, commodity)) ?? 0;
    return amount > 0 ? [{ commodity, share: amount / total }] : [];
  });
}

function inputDay(port: Port, delivered: number, used: number) {
  return {
    port,
    delivered: rounded(delivered),
    used: rounded(used),
    missing: rounded(Math.max(0, port.amount - delivered)),
    left: rounded(Math.max(0, delivered - used)),
  };
}

function outputDay(port: Port, produced: number, shipped: number): DayOutput {
  return {
    port,
    produced: rounded(produced),
    shipped: rounded(shipped),
    left: rounded(Math.max(0, produced - shipped)),
  };
}

function siteDay(site: Site, result: Result): SiteDay {
  const exact = result.factors.get(site.id)!;
  const factor = rounded(exact);
  const needs = required(site);
  const inputs = site.inputs.map((port) => {
    const delivered = result.delivered.get(key(site.id, port.id)) ?? 0;
    const used = needs.includes(port) ? port.amount * exact : delivered;
    const parts = partsOf(site, port, result);
    return { ...inputDay(port, delivered, used), parts };
  });
  const outputs = site.outputs.map((port) => {
    const shipped = result.shipped.get(key(site.id, port.id)) ?? 0;
    return outputDay(port, port.amount * exact, shipped);
  });
  const limits = needs.filter(
    (p) => factor < 1 && supplied(site, p, result.delivered) <= exact + EPSILON,
  );
  return { site, factor, limits, inputs, outputs };
}

function goodsRows(sites: SiteDay[]): Partial<GoodsDay>[] {
  const outputs = sites.flatMap((s) => s.outputs);
  const inputs = sites.flatMap((s) => s.inputs);
  return [
    ...outputs.map(({ port, produced, left }) => ({
      commodity: port.commodity,
      produced,
      left,
    })),
    ...inputs.map(({ port, missing }) => ({
      commodity: isNeed(port.id) ? port.id : port.commodity,
      missing,
    })),
    ...inputs.flatMap(({ parts, used, left }) =>
      parts.map(({ commodity, share }) => ({
        commodity,
        used: used * share,
        left: left * share,
      })),
    ),
  ];
}

function goodsDays(sites: SiteDay[]): GoodsDay[] {
  const rows = goodsRows(sites);
  return [...new Set(rows.map((r) => r.commodity!))].map((commodity) => {
    const own = rows.filter((r) => r.commodity === commodity);
    const sum = (field: 'produced' | 'used' | 'missing' | 'left') =>
      rounded(own.reduce((total, r) => total + (r[field] ?? 0), 0));
    return {
      commodity,
      produced: sum('produced'),
      used: sum('used'),
      missing: sum('missing'),
      left: sum('left'),
    };
  });
}

export function simulateDay(sites: Site[], analysis: Analysis): Day {
  const result = settle(sites, analysis.flows);
  const days = sites.map((s) => siteDay(s, result));
  return { sites: days, goods: goodsDays(days) };
}
