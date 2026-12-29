import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { stationKeys } from '../../src/shared/district';
import type { GameState } from '../../src/shared/types';
import { canTake } from '../../src/simulation/cab';
import { startStation } from '../../src/simulation/district';
import { applyCommand, tick } from '../../src/simulation/engine';
import { defectOf, wearsOut } from '../../src/simulation/locomotive-condition';
import { RESCUE_FEE, rescueStations } from '../../src/simulation/rescue';
import { rescueAhead } from '../../src/simulation/rescue-precedence';
import { brokenEngine } from '../../src/test-levels/levels/lokschaden';

const of = (s: GameState, id: string) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;

function until(s: GameState, done: () => boolean, seconds = 5400) {
  s.paused = false;
  for (let i = 0; i < seconds * 20 && !done(); i++) tick(s);
  expect(done()).toBe(true);
}
const reload = (s: GameState): GameState =>
  validateSave(JSON.parse(JSON.stringify(s)));
const fees = (s: GameState) =>
  s.ledger.entries.filter((e) => e.text.startsWith('Abschlepplok'));

describe.each(stationKeys)('Abschlepplok in %s', (station) => {
  it('hat mindestens einen Nachbarn, der eine Lok schickt', () => {
    expect(rescueStations(startStation(station)).length).toBeGreaterThan(0);
  });
});

it.each(['falkenried', 'westhafen', 'lindenau', 'rosenburg'] as const)(
  'kommt in %s als Lz, ist übernehmbar und fährt zurück',
  (station) => {
    const s = startStation(station);
    s.interlockingMode = 'automatic';
    const own = Object.values(s.vehicles).find((v) => wearsOut(v))!;
    own.trouble = { defect: 'boiler', warned: [], dryMeters: 0 };
    const { id } = rescueStations(s)[0];
    applyCommand(s, { type: 'requestRescue', neighbourId: id });
    const loan = `leihlok-${id}`;
    reload(s);
    until(s, () => !s.transfers.trips.some((t) => t.locomotiveId === loan));
    expect(canTake(s, of(s, loan), loan)).toBe(true);
    reload(s);
    applyCommand(s, {
      type: 'departTransfer',
      consistId: of(s, loan).id,
      neighbourId: id,
    });
    until(s, () => !s.vehicles[loan]);
    reload(s);
    expect(fees(s)).toEqual([expect.objectContaining({ amount: -RESCUE_FEE })]);
  },
  60000,
);

it('verlangt eine liegen gebliebene Lok und schickt nur eine Abschlepplok', () => {
  const s = startStation('falkenried');
  const ask = () =>
    applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
  expect(ask).toThrow('Keine deiner Loks');
  s.vehicles['lok-01'].trouble = { defect: 'dry', warned: [], dryMeters: 300 };
  ask();
  expect(ask).toThrow('bereits angefordert');
});

it('geht anderen Zügen von derselben Strecke vor, sobald sie bereit ist', () => {
  const s = brokenEngine('boiler');
  applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
  const trip = s.transfers.trips[0];
  expect(rescueAhead(s, 'anderer', trip.portalId)).toBeNull();
  s.time = trip.readyAt!;
  expect(rescueAhead(s, 'anderer', trip.portalId)).toContain('Vorrang');
  expect(rescueAhead(s, trip.consistId, trip.portalId)).toBeNull();
});

it('schleppt den Havaristen zum Nachbarn und bekommt ihn repariert zurück', () => {
  const s = brokenEngine('boiler');
  applyCommand(s, { type: 'requestRescue', neighbourId: 'westhafen' });
  const loan = 'leihlok-westhafen';
  until(s, () => !s.transfers.trips.length);
  const dead = of(s, 'lok-01');
  const free = dead.head - s.vehicles['lok-01'].length;
  Object.assign(of(s, loan), {
    path: [{ edgeId: 'g4', direction: 1 }],
    head: free - 1,
    speed: 0,
    target: null,
  });
  applyCommand(s, { type: 'couple', consistId: of(s, loan).id });
  expect(of(s, loan).vehicleIds).toContain('lok-01');
  applyCommand(s, {
    type: 'departTransfer',
    consistId: of(s, loan).id,
    neighbourId: 'westhafen',
  });
  until(s, () => !s.vehicles[loan]);
  until(s, () => !s.transfers.trips.length);
  expect(defectOf(s.vehicles['lok-01'])).toBeUndefined();
  expect(of(s, 'lok-01').offstage).toBeUndefined();
  const repairs = s.ledger.entries.filter((e) =>
    e.text.startsWith('Reparatur beim Nachbarn'),
  );
  expect(repairs).toHaveLength(1);
}, 60000);
