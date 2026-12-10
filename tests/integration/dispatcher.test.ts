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
    expect(departureReason(s, goods, portal, true)).toContain('Gegenzug');
    expect(entryReason(s, goods)).toContain('Gegenzug');
  });

  it('überlässt im manuellen Stellwerk alle Entscheidungen dem Spieler', () => {
    const { s, goods, portal } = opposingTrains('manual');
    const p = consist(s, 'personenzug');
    expect(entryReason(s, goods)).toBeNull();
    expect(entryReason(s, p)).toBeNull();
    expect(advanceReason(s, p)).toBeNull();
    expect(entryPrecedence(s, 'goods', portal)).toBeNull();
    expect(departureReason(s, goods, portal, false)).toBeNull();
    expect(departureReason(s, goods, portal, true)).toContain('Zustimmung');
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
    applyCommand(s, { type: 'switch', switchId: 'W13' });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
    for (const signalId of ['SpO', 'F'])
      applyCommand(s, { type: 'signal', signalId, enabled: true });
    runUntil(s, (s) => s.express!.phase === 'boarding', 20000);
    expect(locate(s.network, d.path, d.head).edgeId).toBe('g0');
  });
});
