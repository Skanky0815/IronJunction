import { settleShunter } from '../helpers/uncouple';
import { expect, it } from 'vitest';
import { t3BeforeA } from '../helpers/west-entry';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { COUPLER_GAP, locate, occupancy } from '../../src/simulation/track';
import { blockAt, blockState } from '../../src/simulation/blocks';
import { validateSave } from '../../src/persistence/save';
import { signalAspect } from '../../src/simulation/signalling';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';

function noOverlap(s: GameState) {
  const o = occupancy(s);
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++)
      if (o[i].vehicleId !== o[j].vehicleId && o[i].edgeId === o[j].edgeId)
        expect(
          Math.min(o[i].high, o[j].high) - Math.max(o[i].low, o[j].low),
        ).toBeLessThanOrEqual(1e-6);
}
function until(s: GameState, done: () => boolean, max = 30000) {
  for (let i = 0; i < max && !done(); i++) {
    tick(s);
    noOverlap(s);
  }
  expect(done(), s.consists[0].status).toBe(true);
}
function vehicles(s: GameState) {
  return s.consists.flatMap((c) => c.vehicleIds).sort();
}
function couplingPosition(s: GameState) {
  const wagons = occupancy(s).filter(
    (o) => o.edgeId === 'g2' && o.consistId === 'c2',
  );
  return Math.min(...wagons.map((o) => o.low)) - COUPLER_GAP;
}

it('sperrt eine Rangierfahrstraße in den belegten Gleisblock bis an den Kuppelpunkt, Zugfahrstraßen bleiben gesperrt', () => {
  const s = createWorld();
  t3BeforeA(s);
  yard(s, 'g2');
  const block = blockAt(s.network, 'g2', 300)!;
  expect(blockState(s, block)).toBe('occupied');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.events.at(-1)?.message).toContain('Gleis 3');
  expect(s.events.at(-1)?.message).toContain('Hinweis');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  expect(signalAspect(s, 'A')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-A' });
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'A',
    edgeId: 'g2',
    distance: 400,
  });
  expect(s.preparedRoutes).toHaveLength(0);
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g2',
    distance: 400,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  const route = s.preparedRoutes[0];
  expect(route.edgeId).toBe('g2');
  expect(route.distance).toBeCloseTo(couplingPosition(s), 6);
  expect(route.reservation.mode).toBe('shunt');
  const g2 = route.reservation.sections.find((x) => x.edgeId === 'g2')!;
  expect(g2.high).toBeCloseTo(couplingPosition(s), 6);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, { type: 'releasePreparedRoute', routeId: route.id });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(validateSave(s)).toEqual(s);
});

it('fährt über die vorbereitete Rangierfahrstraße an die abgestellten Wagen heran und kuppelt', () => {
  const s = createWorld(),
    c = s.consists[0],
    ids = vehicles(s);
  yard(s, 'g2');
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g2',
    distance: 400,
  });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  const coupling = couplingPosition(s);
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g2',
    distance: 400,
  });
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual([c.id]);
  expect(s.reservations[0].mode).toBe('shunt');
  until(s, () => !c.journey && c.target === null);
  expect(c.stopReason).toBe('occupied');
  expect(locate(s.network, c.path, c.head)).toMatchObject({ edgeId: 'g2' });
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(coupling, 6);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
  applyCommand(s, { type: 'couple', consistId: c.id });
  settleShunter(s);
  expect(c.vehicleIds).toEqual(['wagen-01', 'wagen-02', 'wagen-03', 'lok-01']);
  expect(vehicles(s)).toEqual(ids);
  expect(validateSave(s)).toEqual(s);
});

it('stellt Wagen auf dem teilweise belegten Gleis ab, sodass mehrere getrennte Verbände im Block stehen', () => {
  const s = createWorld(),
    c = s.consists[0],
    ids = vehicles(s);
  yard(s, 'g3');
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'g3',
    distance: 400,
  });
  until(s, () => c.target === null);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
  applyCommand(s, { type: 'couple', consistId: c.id });
  settleShunter(s);
  expect(c.vehicleIds).toHaveLength(4);
  applyCommand(s, { type: 'reverse', consistId: c.id });
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'west',
    distance: 60,
  });
  until(s, () => c.target === null);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
  applyCommand(s, { type: 'reverse', consistId: c.id });
  yard(s, 'g2');
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'g2',
    distance: 400,
  });
  expect(c.stopReason).toBe('occupied');
  until(s, () => c.target === null);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
  applyCommand(s, { type: 'split', consistId: c.id, after: 3 });
  settleShunter(s);
  const block = blockAt(s.network, 'g2', 300)!;
  const inBlock = new Set(
    occupancy(s)
      .filter((o) => o.edgeId === 'g2' && o.vehicleId !== 'lok-01')
      .map((o) => o.consistId),
  );
  expect(inBlock.size).toBe(2);
  expect(blockState(s, block)).toBe('occupied');
  noOverlap(s);
  expect(vehicles(s)).toEqual(ids);
  expect(validateSave(s)).toEqual(s);
});
