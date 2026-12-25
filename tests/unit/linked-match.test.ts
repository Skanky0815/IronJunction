import { expect, it } from 'vitest';
import {
  advanceMatch,
  changeClock,
  clockFor,
  createMatch,
  reportProgress,
  takeSeat,
} from '../../src/linked/match';

const BOTH = ['falkenried', 'westhafen'];
function match() {
  const m = createMatch('ABCDEF', '1');
  takeSeat(m, 'a', 'falkenried');
  takeSeat(m, 'b', null);
  return m;
}

it('vergibt jeden Bahnhof einmal und erkennt Rückkehrer am Schlüssel', () => {
  const m = match();
  expect(m.seats.westhafen.token).toBe('b');
  expect(takeSeat(m, 'a', null)).toBe('falkenried');
  expect(takeSeat(m, 'b', 'westhafen')).toBe('westhafen');
  expect(() => takeSeat(m, 'c', null)).toThrow('kein Bahnhof');
  expect(() => takeSeat(m, 'a', 'westhafen')).toThrow('kein Bahnhof');
});

it('hält die Uhr an, sobald ein Spieler fehlt oder zurückliegt', () => {
  const m = match();
  advanceMatch(m, ['falkenried'], 5);
  expect(m.office.tick).toBe(0);
  advanceMatch(m, BOTH, 5);
  expect(m.office.tick).toBe(5);
  reportProgress(m, 'falkenried', 5000);
  advanceMatch(m, BOTH, 5000);
  expect(m.office.tick).toBe(400);
  reportProgress(m, 'westhafen', 5000);
  advanceMatch(m, BOTH, 5);
  expect(m.office.tick).toBe(405);
});

it('pausiert sofort und setzt nur gemeinsam fort', () => {
  const m = match();
  changeClock(m, 'westhafen', { kind: 'pause' });
  changeClock(m, 'westhafen', { kind: 'resume' });
  expect(m.paused).toBe(true);
  expect(clockFor(m, 'falkenried', BOTH).partner.resume).toBe(true);
  changeClock(m, 'falkenried', { kind: 'resume' });
  expect(m.paused).toBe(false);
  expect(clockFor(m, 'falkenried', BOTH).own.resume).toBe(false);
});

it('beschleunigt nur gemeinsam und bremst sofort', () => {
  const m = match();
  changeClock(m, 'falkenried', { kind: 'speed', speed: 4 });
  expect(m.speed).toBe(1);
  changeClock(m, 'westhafen', { kind: 'speed', speed: 4 });
  expect(m.speed).toBe(4);
  changeClock(m, 'westhafen', { kind: 'speed', speed: 2 });
  expect(m.speed).toBe(2);
  expect(() =>
    changeClock(m, 'westhafen', { kind: 'speed', speed: 99 }),
  ).toThrow();
});
