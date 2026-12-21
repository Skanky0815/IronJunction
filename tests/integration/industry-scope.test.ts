import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { checkIndustryPlan } from '../../src/simulation/industry-plan';
import {
  industry,
  siteIndustry,
  siteLabel,
  siteSide,
} from '../../src/simulation/industries';
import { loadingSection } from '../../src/simulation/loading-siding';
import { emptyNetwork } from '../../src/simulation/world-network';
import {
  existingOrderLimit,
  canWorkOrder,
} from '../../src/simulation/economy-wagons';
import { legacyTimber } from '../helpers/legacy-timber';
import { networkSubset } from '../../src/test-levels/kit-subset';

it('trennt Netzabschnitte auch bei gleicher Gleiskennung', () => {
  const unknown = emptyNetwork();
  expect(loadingSection('coal', unknown)).toBeUndefined();
  expect(loadingSection('constructor', unknown)).toBeUndefined();
  for (const id of ['westhafen', 'falkenried'] as const) {
    const n = networkSubset(startStation(id).network, ['coal']);
    expect(loadingSection('coal', n)).toBe(levelData(id).loading.coal);
    expect(siteIndustry('coal', n)).toBe(industry('bw', n));
  }
});

it('nutzt neue Kennungen und die Zuordnung eines zweiten Abschnitts nur vor Ort', () => {
  const s = startStation('kleinwalde');
  const other = startStation('westhafen');
  const data = levelData('kleinwalde');
  const config = {
    ...industry('kwCoal', s),
    id: 'muehle',
    siding: 'rampeA',
    name: 'Mühle',
    tracks: {
      rampeA: { name: 'Annahme', side: -1 as const, goods: ['Kohle' as const] },
    },
  };
  const n = s.network;
  n.edges.rampeA = n.edges.kwCoal;
  n.edges.rampeB = n.edges.kwCoal;
  const { sites, loading } = data;
  try {
    data.sites = [...sites, config];
    data.loading = {
      ...loading,
      rampeA: loading.kwCoal,
      rampeB: { ...loading.kwCoal, main: 'rampeA' },
    };
    checkIndustryPlan(data, n);
    expect(siteIndustry('rampeB', n)).toBe(config);
    expect(siteSide('rampeB', n)).toBe(-1);
    expect(siteLabel('rampeB', s)).toBe('Mühle · Annahme');
    expect(industry('muehle', other)).toBeUndefined();
    expect(loadingSection('rampeB', other.network)).toBeUndefined();
    expect(() =>
      checkIndustryPlan({ ...data, sites: [...data.sites, config] }, n),
    ).toThrow('Betriebskennung');
    expect(() => checkIndustryPlan({ ...data, sites }, n)).toThrow('Ladezone');
  } finally {
    Object.assign(data, { sites, loading });
  }
});

it('gewährt die Sondermenge nur für bereits zugeteilte Wagen des konfigurierten Betriebs', () => {
  const s = legacyTimber();
  const v = s.vehicles['wagen-04'];
  const order = s.orders.find((o) => o.id === v.orderId)!;
  expect(existingOrderLimit(v, order, s)).toBe(12);
  expect(canWorkOrder(v, order, s)).toBe(true);
  expect(existingOrderLimit(v, { ...order, id: 'neu' }, s)).toBe(0);
  expect(
    existingOrderLimit(v, { ...order, from: 'f1' }, startStation('westhafen')),
  ).toBe(0);
});
