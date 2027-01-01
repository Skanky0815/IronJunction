import { addDemand } from '../../src/simulation/economy-demand';
import { createTransport } from '../../src/simulation/economy-transport';
import { loadStockWagon } from '../../src/simulation/transfer-stock-loading';
import { applyCommand } from '../../src/simulation/engine';
import { expect, it } from 'vitest';
import { freightPreview } from '../../src/test-levels/regional-freight';
import {
  relaySeconds,
  finishRelay,
} from '../../src/simulation/branch-transfer';
import {
  stockTransferReason,
  requestStockTransfer,
} from '../../src/simulation/neighbour-stock-dispatch';
import { readyStock } from '../../src/simulation/ready-stock';
import { tickProduction } from '../../src/simulation/economy-production';
import { stock } from '../../src/simulation/economy-state';
import { createWorld } from '../../src/simulation/world';

it.each([
  'kleinwalde',
  'rosenburg',
  'eichenfeld',
  'grossstadt',
  'oststadt',
] as const)('reserviert bei der Übergabe aus %s genau einen Wagen', (id) => {
  const s = freightPreview().home.state;
  const wagon = readyStock(s, id)[0].id;
  const at = (station: string) =>
    readyStock(s, station).some((w) => w.id === wagon);
  expect(stockTransferReason(s, id, [wagon, wagon])).toBeTruthy();
  requestStockTransfer(s, id, [wagon]);
  expect(at(id)).toBe(false);
  expect(at('lindenau')).toBe(false);
  expect(stockTransferReason(s, id, [wagon])).toBeTruthy();
  s.time += relaySeconds(id);
  finishRelay(s);
  expect(at('lindenau')).toBe(true);
  expect(s.consists.filter((c) => c.vehicleIds.includes(wagon))).toHaveLength(
    1,
  );
});

it('betreibt die Lager nur in der regionalen Probefahrt', () => {
  const s = freightPreview().home.state;
  const wood = stock(s, 'kleinwalde', 'Rundholz');
  const flour = stock(s, 'kleinwalde', 'Mehl');
  tickProduction(s, 3600);
  tickProduction(s, 0);
  expect(stock(s, 'kleinwalde', 'Rundholz')).toBe(wood + 2);
  expect(stock(s, 'kleinwalde', 'Mehl')).toBeLessThan(flour);
  expect(
    createWorld().economy.industries.some((i) => i.id === 'kleinwalde'),
  ).toBe(false);
});

it.each([
  ['kleinwalde', 'Rundholz', 'Mehl'],
  ['rosenburg', 'Stückgut', 'Kohle'],
  ['grossstadt', 'Post', 'Kohle'],
  ['oststadt', 'Ziegel', 'Schotter'],
  ['lindenau', 'Rundholz', 'Schotter'],
  ['saw', 'Schnittholz', 'Rundholz'],
] as const)('prüft Produktion und Verbrauch bei %s', (id, output, input) => {
  const s = freightPreview().home.state;
  const before = stock(s, id, output);
  const supply = stock(s, id, input);
  tickProduction(s, 3600);
  tickProduction(s, 0);
  expect(stock(s, id, output)).toBeGreaterThan(before);
  expect(stock(s, id, input)).toBeLessThan(supply);
});

it('behält Ladung und Auftrag von Rosenburg über Lindenau bis zur Weiterfahrt', () => {
  const s = freightPreview().home.state;
  const id = readyStock(s, 'rosenburg')[0].id;
  const demand = addDemand(s, 'goodsShed', 'Stückgut', 'receive', 8);
  const transport = createTransport(s, demand, 'rosenburg', 8);
  const before = stock(s, 'rosenburg', 'Stückgut');
  expect(loadStockWagon(s, transport, s.vehicles[id])).toBe(true);
  expect(stock(s, 'rosenburg', 'Stückgut')).toBeCloseTo(before - 8);
  applyCommand(s, {
    type: 'requestStockTransfer',
    neighbourId: 'rosenburg',
    wagonIds: [id],
  });
  const arrival = s.linked!.freightRun!.relay!.arrival;
  s.time = arrival - 0.05;
  finishRelay(s);
  expect(readyStock(s, 'lindenau').some((w) => w.id === id)).toBe(false);
  s.time = arrival;
  finishRelay(s);
  expect(readyStock(s, 'lindenau').find((w) => w.id === id)?.destination).toBe(
    'goodsShed',
  );
  expect(stockTransferReason(s, 'lindenau', [id])).toContain('09:00');
  s.time = 9 * 3600;
  expect(stockTransferReason(s, 'lindenau', [id])).toBeNull();
  applyCommand(s, {
    type: 'requestStockTransfer',
    neighbourId: 'lindenau',
    wagonIds: [id],
  });
  expect(s.freight?.stockIds).toContain(id);
  expect(s.vehicles[id].load).toBe(8);
  expect(
    s.orders.filter((o) => o.vehicleId === id).map((o) => o.transportId),
  ).toEqual([transport.id]);
  expect(transport.delivered).toBe(0);
  expect(stock(s, 'rosenburg', 'Stückgut')).toBeCloseTo(before - 8);
});

it('führt die Zubringer aus Großstadt und Eichenfeld über Westhafen nach Lindenau', () => {
  expect(relaySeconds('grossstadt')).toBe(14 * 120);
  expect(relaySeconds('eichenfeld')).toBe(25 * 120);
});
