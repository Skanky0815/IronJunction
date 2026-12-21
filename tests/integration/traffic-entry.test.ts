import { settleShunter } from '../helpers/uncouple';
import { expect, it } from 'vitest';
import { dueNow } from '../helpers/line-arrival';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { entryBlock, entryClear } from '../../src/simulation/traffic';
import { blockState } from '../../src/simulation/blocks';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';
import {
  LINE_LAYOUT as L,
  WEST_ACCESS_LENGTH,
} from '../../src/simulation/world-line-layout';

const RA = L.shuntLimit - WEST_ACCESS_LENGTH,
  A_LEAD = L.entry - WEST_ACCESS_LENGTH,
  BKW = L.block - WEST_ACCESS_LENGTH;

function run(s: GameState) {
  for (let i = 0; i < 20000 && s.consists.some((c) => c.target !== null); i++)
    tick(s);
  expect(s.consists.every((c) => c.target === null)).toBe(true);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
}
function noOverlap(s: GameState) {
  const o = occupancy(s);
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++)
      if (o[i].vehicleId !== o[j].vehicleId && o[i].edgeId === o[j].edgeId)
        expect(
          Math.min(o[i].high, o[j].high) - Math.max(o[i].low, o[j].low),
        ).toBeLessThanOrEqual(1e-6);
}
function composedTrainOnLead(s: GameState, distance: number) {
  yard(s, 'g2');
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g2',
    distance: 300,
  });
  run(s);
  applyCommand(s, { type: 'couple', consistId: 'c1' });
  settleShunter(s);
  const train = s.consists.find((c) => c.id === 'c1')!;
  expect(train.vehicleIds).toContain('lok-01');
  expect(train.vehicleIds.length).toBeGreaterThan(1);
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  if (distance > RA) {
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: 'west',
      direction: 'outbound',
    });
    applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
  }
  applyCommand(s, { type: 'move', consistId: 'c1', edgeId: 'lead', distance });
  run(s);
  if (distance > RA)
    applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'shunt' });
  return train;
}
function eastboundPassenger(s: GameState) {
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  const c = s.consists.find((c) => c.id === 'personenzug')!;
  s.passenger!.direction = 'eastbound';
  c.offstage = 'west';
  c.path = [{ edgeId: 'lead', direction: -1 }];
  return c;
}

it('hält die T11 beim Nachbarn, wenn der Güterzug hinter dem Einfahrsignal den Fahrweg sperrt', () => {
  const s = createWorld(),
    train = composedTrainOnLead(s, RA - 10);
  const parts = occupancy(s).filter((o) => o.consistId === train.id);
  const block = entryBlock(s, 'west')!;
  expect(block.signalIds.sort()).toEqual(['Bkw1', 'Bkw2']);
  expect(parts.some((o) => o.edgeId === 'lead')).toBe(true);
  expect(parts.every((o) => o.edgeId !== 'lead' || o.high <= A_LEAD)).toBe(
    true,
  );
  expect(blockState(s, block)).toBe('free');
  expect(entryClear(s, 'west')).toBe(true);
  const c = eastboundPassenger(s);
  const ids = s.consists.flatMap((c) => c.vehicleIds).sort();
  for (let i = 0; i < 20000 && !s.passenger!.waitReason; i++) {
    tick(s);
    noOverlap(s);
  }
  expect(s.passenger!.phase).toBe('scheduled');
  expect(c.offstage).toBe('west');
  expect(s.passenger!.waitReason).toContain('Wartet beim Nachbarn');
  expect(validateSave(s)).toEqual(s);
  for (let i = 0; i < 200; i++) tick(s);
  expect(s.passenger!.phase).toBe('scheduled');
  noOverlap(s);
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g2',
    distance: 300,
  });
  for (let i = 0; i < 30000 && s.passenger!.phase !== 'boarding'; i++) {
    tick(s);
    noOverlap(s);
  }
  expect(s.passenger!.phase).toBe('boarding');
  expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(ids);
});

it('hält die T11 bei belegtem Einfahrbereich zurück und setzt nach Räumung fort', () => {
  const s = createWorld(),
    train = composedTrainOnLead(s, BKW + 100);
  expect(
    occupancy(s).some(
      (o) => o.consistId === train.id && o.edgeId === 'lead' && o.high > BKW,
    ),
  ).toBe(true);
  expect(blockState(s, entryBlock(s, 'west')!)).toBe('occupied');
  expect(entryClear(s, 'west')).toBe(false);
  const c = eastboundPassenger(s);
  dueNow(s, 'passenger');
  for (let i = 0; i < 2000; i++) tick(s);
  expect(s.passenger!.phase).toBe('scheduled');
  expect(c.offstage).toBe('west');
  expect(s.passenger!.waitReason).toContain(
    'Westliche Strecke · Westhafen belegt durch T 3',
  );
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g2',
    distance: 300,
  });
  for (let i = 0; i < 30000 && s.passenger!.phase !== 'boarding'; i++) {
    tick(s);
    noOverlap(s);
  }
  expect(s.passenger!.phase).toBe('boarding');
  expect(validateSave(s)).toEqual(s);
});

it('sperrt den Spawn weiterhin bei Fahrstraßen in den Einfahrbereich', () => {
  const s = createWorld();
  yard(s, 'g2');
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g2',
    distance: 300,
  });
  run(s);
  applyCommand(s, { type: 'couple', consistId: 'c1' });
  settleShunter(s);
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'outbound',
  });
  applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'lead',
    distance: BKW + 200,
  });
  expect(blockState(s, entryBlock(s, 'west')!)).toBe('reserved');
  expect(entryClear(s, 'west')).toBe(false);
});
