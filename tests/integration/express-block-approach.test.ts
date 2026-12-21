import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { locate } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling-aspects';
import type { Consist } from '../../src/shared/types';
import { runUntil } from '../helpers/scenario';
import {
  EAST_ACCESS_LENGTH,
  LINE_LAYOUT,
  eastLine,
} from '../../src/simulation/world-line-layout';

const BK = LINE_LAYOUT.block - EAST_ACCESS_LENGTH;
const HOME = eastLine(LINE_LAYOUT.entry, true);

function expressHeldAtBk1() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  configureThrough(s, 'express', true, 1800);
  const d = s.consists.find((c) => c.id === s.express!.consistId)!;
  runUntil(s, () => s.lineBlocks.some((l) => l.trains.length > 0));
  const wagons = s.consists[1];
  wagons.path = [{ edgeId: 'approachEast', direction: 1 }];
  wagons.head = BK - 300;
  runUntil(s, () => !d.offstage && d.target === null && waitsAt(d, 'Bk1'));
  return { s, d, wagons };
}

function waitsAt(c: Consist, signalId: string) {
  return c.stopReason === 'signal' && c.signalWait?.signalId === signalId;
}

function blockPlatform(wagons: Consist) {
  wagons.path = [{ edgeId: 'g1', direction: 1 }];
  wagons.head = 380;
}

it('zieht den D bei Fahrt am Bk1 bis vor das Einfahrsignal vor, wenn beide Bahnsteiggleise belegt sind', () => {
  const { s, d, wagons } = expressHeldAtBk1();
  expect(locate(s.network, d.path, d.head)).toMatchObject({
    edgeId: 'approachEast',
    distance: BK + 10,
  });
  blockPlatform(wagons);
  const other = s.consists[2];
  const previous = { path: other.path, head: other.head };
  other.path = [{ edgeId: 'g0', direction: 1 }];
  other.head = 380;
  expect(signalAspect(s, 'Bk1')).toBe('proceed');
  runUntil(s, () => d.target === null && waitsAt(d, 'N'), 4000);
  expect(locate(s.network, d.path, d.head)).toMatchObject({
    edgeId: HOME.edgeId,
    distance: HOME.distance + 10,
  });
  expect(signalAspect(s, 'N')).toBe('halt');
  expect(signalAspect(s, 'Bk1')).toBe('halt');
  for (let i = 0; i < 200; i++) tick(s);
  expect(d.speed).toBe(0);
  Object.assign(other, previous);
  runUntil(s, () => s.express!.phase === 'boarding', 16000);
  expect(locate(s.network, d.path, d.head).edgeId).toBe('g0');
});

it('lässt den D vor Bk1 stehen, solange der Block dahinter belegt ist', () => {
  const { s, d } = expressHeldAtBk1();
  const before = d.head;
  for (let i = 0; i < 2000; i++) tick(s);
  expect(d.head).toBe(before);
  expect(signalAspect(s, 'Bk1')).toBe('halt');
});

it('wechselt nach dem Halt am Bk1 auf das freie Bahnsteiggleis und fährt danach zum Streckenziel', () => {
  const { s, d, wagons } = expressHeldAtBk1();
  blockPlatform(wagons);
  runUntil(s, () => s.express!.phase === 'boarding', 16000);
  expect(locate(s.network, d.path, d.head).edgeId).toBe('g0');
  runUntil(s, () => s.express!.completedVisits === 1, 40000);
  expect(d.offstage).toBe('west');
});
