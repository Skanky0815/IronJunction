import { passengerPlatform } from '../../src/simulation/passenger-crossings';
import { startStation } from '../../src/simulation/district';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { serviceEntry } from '../../src/simulation/service-portals';
import { offstageAt } from '../../src/simulation/portals';
import { consistLength, locate } from '../../src/simulation/track';
import {
  advanceReason,
  departureReason,
  entryPrecedence,
  entryReason,
} from '../../src/simulation/dispatcher';
import { runUntil } from '../helpers/scenario';
import { arrivedNow, dueNow, grantOffers } from '../helpers/line-arrival';

const consist = (s: GameState, id: string) =>
  s.consists.find((c) => c.id === id)!;

function opposingTrains(mode: 'automatic' | 'manual') {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode });
  configurePassenger(s, true, 1800);
  arrivedNow(s, 'passenger');
  configureThrough(s, 'goods', true, 1800);
  const goods = consist(s, 'durchgangsgueterzug');
  const portal = serviceEntry(s.network, 'goods', 'east');
  Object.assign(goods, offstageAt(portal, consistLength(s, goods)));
  s.goods!.direction = 'eastbound';
  dueNow(s, 'goods');
  return { s, goods, portal: portal.id };
}

describe('Disposition getrennt von Zugauftrag und Sicherung', () => {
  it('entscheidet im Automatikbetrieb über Abfahrt und Einfahrt', () => {
    const { s, goods, portal } = opposingTrains('automatic');
    expect(departureReason(s, goods, portal)).toContain('Gegenzug');
    expect(entryReason(s, goods)).toContain('Gegenzug');
  });

  it('überlässt im manuellen Stellwerk alle Entscheidungen dem Spieler', () => {
    const { s, goods, portal } = opposingTrains('manual');
    const p = consist(s, 'personenzug');
    expect(entryReason(s, goods)).toBeNull();
    expect(entryReason(s, p)).toBeNull();
    expect(advanceReason(s, p)).toBeNull();
    expect(entryPrecedence(s, 'goods', portal)).toBeNull();
    expect(departureReason(s, goods, portal)).toContain('Zustimmung');
  });

  it('lässt den D im manuellen Stellwerk am Bahnsteig der gestellten Fahrstraße halten', () => {
    const s = createWorld();
    parkShunterInShed(s);
    configureThrough(s, 'express', true, 1800);
    dueNow(s, 'express');
    const d = consist(s, 'schnellzug');
    runUntil(
      s,
      (s) => grantOffers(s) || (d.speed === 0 && d.status.includes('Signal N')),
      60000,
    );
    applyCommand(s, { type: 'switch', switchId: 'W05' });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
    runUntil(s, (s) => s.express!.phase === 'boarding', 20000);
    expect(locate(s.network, d.path, d.head).edgeId).toBe('g0');
  });
});

it('hält die Ausfahrt eines bereits sichtbaren Durchgangszugs für ihn frei', () => {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  configureThrough(s, 'rapid', true, 7200);
  dueNow(s, 'rapid');
  runUntil(s, (state) => state.rapid!.phase === 'passing');
  configurePassenger(s, true, 3600);
  const p = s.passenger!;
  p.direction = s.rapid!.direction === 'westbound' ? 'eastbound' : 'westbound';
  const portal = serviceEntry(
    s.network,
    'passenger',
    p.direction === 'eastbound' ? 'east' : 'west',
  );
  const c = consist(s, p.consistId);
  Object.assign(c, offstageAt(portal, consistLength(s, c)));
  dueNow(s, 'passenger');
  expect(departureReason(s, c, portal.id)).toContain('Durchfahrt');
  runUntil(
    s,
    (state) =>
      state.rapid!.completedVisits === 1 &&
      state.passenger!.completedVisits === 1,
    110000,
  );
});

it('prüft das Zielgleis der Trasse unabhängig von der parallelen Hauptstrecke', () => {
  const s = startStation('westhafen');
  const runs = s.scheduledRuns!;
  const branch = runs.find((r) => r.service === 'passenger' && !r.counter)!;
  const main = runs.find((r) => r.service === 'express')!;
  const parked = consist(s, 'offene');
  const original = parked.path;
  const originalHead = parked.head;
  parked.path = [{ edgeId: branch.track, direction: 1 }];
  parked.head = s.network.edges[branch.track].geometry.length - 1;
  const reason = () =>
    departureReason(s, consist(s, branch.consistId), branch.entry);
  expect(reason()).toContain('Zustimmung');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  expect(reason()).toContain(s.network.edges[branch.track].name);
  expect(departureReason(s, consist(s, main.consistId), main.entry)).toBeNull();
  parked.path = original;
  parked.head = originalHead;
  expect(reason()).toBeNull();
});

it('lässt Gegenzüge nur bei zwei passenden freien Bahnsteigen gleichzeitig anfahren', () => {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  configurePassenger(s, true, 1800);
  arrivedNow(s, 'passenger');
  const counter = consist(s, s.counterPassenger!.consistId);
  const first = consist(s, s.passenger!.consistId);
  expect(entryReason(s, counter)).toBeNull();
  const engine = s.vehicles[counter.vehicleIds[0]];
  engine.length += 1000;
  expect(entryReason(s, counter)).toContain('Gegenzug');
  engine.length -= 1000;
  const stop = passengerPlatform(s, s.passenger!)!.position;
  const blocker = s.consists.find((c) => c.id !== first.id && !c.offstage)!;
  blocker.path = [{ edgeId: stop.edgeId, direction: 1 }];
  blocker.head = s.network.edges[stop.edgeId].geometry.length / 2;
  expect(entryReason(s, counter)).toContain('Gegenzug');
});
