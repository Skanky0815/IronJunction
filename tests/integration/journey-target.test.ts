import { stopBoard } from '../../src/simulation/stop-markers';
import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { locate } from '../../src/simulation/track';
import {
  journeyTarget,
  journeyTargetDetail,
  journeyTargetForSelection,
  journeyTargetTitle,
} from '../../src/simulation/journey-target';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';

function until(s: GameState, done: () => boolean) {
  for (let i = 0; i < 30000 && !done(); i++) tick(s);
  expect(done(), s.consists[0].status).toBe(true);
}

it('zeigt ohne Auftrag ausdrücklich kein Fahrtziel', () => {
  const s = createWorld(),
    c = s.consists[0];
  expect(journeyTarget(s, c)).toBeNull();
  expect(journeyTargetTitle(journeyTarget(s, c))).toBe('Kein Fahrtziel');
  expect(journeyTargetForSelection(s, null)).toBeNull();
});

it('leitet Zielgleis und Halttafel aus dem laufenden Fahrauftrag ab und entfernt das Ziel am Ziel', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: stopBoard(s.network, 'g1', 1)!.position.distance,
  });
  const target = journeyTarget(s, c)!;
  expect(target).toMatchObject({
    kind: 'journey',
    edgeId: 'g1',
    distance: stopBoard(s.network, 'g1', 1)!.position.distance,
    track: 'Gleis 2 · Durchfahrt',
    marker: 'Halttafel Bahnsteig Gleis 2 · Richtung Ost',
    waitingSignal: null,
  });
  expect(journeyTargetTitle(target)).toBe('Fahrtziel: Gleis 2 · Durchfahrt');
  expect(journeyTargetDetail(target)).toBe(
    'Halttafel Bahnsteig Gleis 2 · Richtung Ost',
  );
  expect(journeyTargetForSelection(s, c.vehicleIds[0])).toEqual(target);
  until(s, () => !c.journey);
  expect(journeyTarget(s, c)).toBeNull();
});

it('behält beim Halt vor einem Signal das eigentliche Fahrtziel und nennt das Signal nur als Zwischenhalt', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => c.target === null);
  const target = journeyTarget(s, c)!;
  expect(target).toMatchObject({
    kind: 'journey',
    edgeId: 'g1',
    distance: 300,
    waitingSignal: 'SpW',
  });
  expect(locate(s.network, c.path, c.head).edgeId).not.toBe('g1');
  expect(journeyTargetDetail(target)).toBe('300 m');
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g1',
    distance: 250,
  });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  expect(journeyTarget(s, c)).toMatchObject({
    edgeId: 'g1',
    distance: 300,
    waitingSignal: null,
  });
});

it('entfernt das Fahrtziel beim Abbruch und folgt einem neuen Ziel', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => c.target === null);
  applyCommand(s, { type: 'stop', consistId: c.id });
  expect(journeyTarget(s, c)).toBeNull();
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 250,
  });
  expect(journeyTarget(s, c)).toMatchObject({ edgeId: 'g1', distance: 250 });
});

it('nennt bei einer Fahrt an abgestellte Wagen das Kuppelziel an der tatsächlichen Halteposition', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  yard(s, 'g2');
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g2',
    distance: 400,
  });
  until(s, () => c.target !== null && c.stopReason === 'occupied');
  const target = journeyTarget(s, c)!;
  const stop = locate(s.network, c.path, c.target!);
  expect(target.kind).toBe('coupling');
  expect(target.edgeId).toBe(stop.edgeId);
  expect(target.distance).toBeCloseTo(stop.distance, 6);
  expect(journeyTargetTitle(target)).toMatch(/^Kuppelziel: /);
  until(s, () => c.target === null);
  expect(journeyTarget(s, c)).toBeNull();
});
