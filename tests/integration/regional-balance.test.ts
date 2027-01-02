import { expect, it } from 'vitest';
import { freightPreview } from '../../src/test-levels/regional-freight';
import { regionalBalance } from '../../src/simulation/regional-balance';
import { tickProduction } from '../../src/simulation/economy-production';
import {
  industryState,
  storeState,
  stock,
} from '../../src/simulation/economy-state';
import { industry } from '../../src/simulation/industries';
import { startStation } from '../../src/simulation/district';

it('zählt den Orts- und Betriebsbedarf genau einmal und trennt Vorräte vom Aufkommen', () => {
  const { home, port } = freightPreview();
  const rows = regionalBalance(home.state);
  const imports = Object.fromEntries(
    rows.filter((r) => r.imports).map((r) => [r.commodity, r.imports]),
  );
  expect(imports).toEqual({
    Kohle: 529,
    Kartoffeln: 123,
    Schnittholz: 79,
    Ton: 60,
    Stückgut: 52,
    Mehl: 34,
    Ziegel: 26,
    Getreidesäcke: 20,
    Expressgut: 4,
    Salz: 1,
  });
  expect(rows.find((r) => r.commodity === 'Seefisch')).toMatchObject({
    demand: 64,
    supply: 90,
    surplus: 26,
    imports: 0,
  });
  expect(rows.find((r) => r.commodity === 'Schotter')).toMatchObject({
    demand: 48,
    supply: 152,
    surplus: 104,
  });
  const timber = () =>
    regionalBalance(home.state).find((r) => r.commodity === 'Schnittholz')!;
  const before = timber().stock;
  storeState(port.state, 'g4', 'Schnittholz')!.amount += 2;
  expect(timber().stock).toBeCloseTo(before + 2);
  expect(timber().imports).toBe(79);
  expect(regionalBalance(startStation('falkenried'))).toEqual([]);
});

it('verbraucht die Handelsvorräte und lässt nur die Fischanlandung weiterlaufen', () => {
  const { home, port } = freightPreview();
  const s = home.state;
  const p = port.state;
  const coal = stock(s, 'eichenfeld', 'Kohle');
  const potatoes = stock(s, 'eichenfeld', 'Kartoffeln');
  const fish = stock(p, 'k1', 'Seefisch');
  const wood = stock(p, 'g4', 'Schnittholz');
  for (const state of [s, p]) {
    tickProduction(state, 3600);
    tickProduction(state, 0);
  }
  expect(stock(s, 'eichenfeld', 'Kohle')).toBeLessThan(coal);
  expect(stock(s, 'eichenfeld', 'Kartoffeln')).toBeLessThan(potatoes);
  expect(stock(p, 'k1', 'Seefisch')).toBeCloseTo(fish + 7.5);
  expect(stock(p, 'g4', 'Schnittholz')).toBeLessThan(wood);
  for (const id of ['k2', 'f1', 'f2', 'l1'])
    expect(industry(id, p).recipes).toEqual([]);
  expect(
    industry('k2', startStation('westhafen')).recipes.length,
  ).toBeGreaterThan(0);
});

it.each([
  ['Mühle', 'Getreidesäcke', 'Mehl'],
  ['Ziegelei', 'Ton', 'Ziegel'],
  ['Ziegelei', 'Kohle', 'Ziegel'],
] as const)('unterbricht die %s ohne %s', (name, input, output) => {
  const s = freightPreview().home.state;
  const index = industry('oststadt', s).recipes.findIndex(
    (r) => r.name === name,
  );
  tickProduction(s, 3600);
  const product = storeState(s, 'oststadt', output)!;
  const before = product.produced;
  expect(before).toBeGreaterThan(0);
  storeState(s, 'oststadt', input)!.amount = 0;
  tickProduction(s, 3600);
  expect(industryState(s, 'oststadt').recipes[index].status).toBe('shortage');
  expect(product.produced).toBe(before);
});
