import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import { tickNeighbourWagonRequests } from '../../src/simulation/neighbour-wagon-requests';
import { freightYardTrack } from '../../src/simulation/neighbour-yard';

it('bietet den fertig beladenen Nm ohne Wagenanforderung an und hält das Aufnahmegleis', () => {
  const state = createWorld();
  state.time = 10 * 3600;
  tickNeighbourWagonRequests(state, 0.05);
  expect(state.transfers.wagonRequests).toHaveLength(0);
  expect(state.freight).toMatchObject({
    collectionOrigin: 'westhafen',
    deliveryOnly: true,
    stockIds: ['reserve-westhafen-60201'],
  });
  const berth = freightYardTrack(state, 'westhafen');
  expect(berth).toBe('G1');
  expect(validateSave(state).freight?.yardTrack).toBe(berth);
  expect(
    state.orders.find((o) => o.vehicleId === 'reserve-westhafen-60201'),
  ).toMatchObject({
    amount: 15,
    to: 'goodsShed',
  });
});
