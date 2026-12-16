import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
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

it('liefert für einen eigenständigen Bedarf den vorhandenen leeren Flachwagen', () => {
  const state = createWorld();
  state.time = 10 * 3600;
  const id = 'reserve-westhafen-60202';
  const original = structuredClone(state.vehicles[id]);
  applyCommand(state, {
    type: 'requestNeighbourWagons',
    neighbourId: 'westhafen',
    need: {
      count: 1,
      classKey: 'ssml',
      commodity: 'Schnittholz',
      destination: null,
      loaded: false,
    },
  });
  tickNeighbourWagonRequests(state, 0.05);
  expect(state.freight?.stockIds).toEqual([id]);
  expect(state.vehicles[id]).toEqual(original);
  expect(state.transfers.wagonRequests).toHaveLength(0);
  expect(validateSave(state).freight?.yardTrack).toBe('G1');
});

it('hält den Bedarf offen, wenn die angeforderte Wagenanzahl nicht im Bestand ist', () => {
  const state = createWorld();
  state.time = 10 * 3600;
  state.interlockingMode = 'automatic';
  const fleet = Object.keys(state.vehicles);
  applyCommand(state, {
    type: 'requestNeighbourWagons',
    neighbourId: 'westhafen',
    need: {
      count: 2,
      classKey: 'ssml',
      commodity: 'Schnittholz',
      destination: null,
      loaded: false,
    },
  });
  tickNeighbourWagonRequests(state, 0.05);
  expect(state.transfers.wagonRequests).toHaveLength(1);
  expect(state.freight).toBeUndefined();
  expect(Object.keys(state.vehicles)).toEqual(fleet);
});
