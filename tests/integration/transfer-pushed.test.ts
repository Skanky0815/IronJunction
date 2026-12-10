import { describe, expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { scenarios } from '../helpers/scenarios';
import {
  availableBrakemen,
  transferFormation,
} from '../../src/simulation/transfer-formation';
import { PUSHED_MESSAGE } from '../../src/simulation/transfer-pushed';
import { validateSave } from '../../src/persistence/save';
import type { Consist, GameState } from '../../src/shared/types';

function atG3() {
  const s = scenarios.t3WithLoadedWagonsAtGravelWorks();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g3',
    distance: 300,
  });
  settle(s, c);
  return { s, c };
}

function settle(s: GameState, c: Consist) {
  for (
    let i = 0;
    i < 80000 && (c.journey || c.speed !== 0 || c.target !== null);
    i++
  )
    tick(s);
}

function locoWest(c: Consist) {
  c.vehicleIds = ['lok-01', ...c.vehicleIds.filter((id) => id !== 'lok-01')];
}

const codes = (s: GameState, c: Consist, neighbourId: string) =>
  transferFormation(s, c, neighbourId).violations.map((v) => v.code);

function register(s: GameState, c: Consist, neighbourId: string) {
  const report = transferFormation(s, c, neighbourId, availableBrakemen(s, c));
  applyCommand(s, {
    type: 'departTransfer',
    consistId: c.id,
    neighbourId,
    formation: {
      key: report.key,
      brakemen: report.brakemen,
      acceptViolations: true,
    },
  });
  return report;
}

function runToDeparture(s: GameState) {
  s.paused = false;
  for (let i = 0; i < 80000 && s.transfers.trips[0].phase === 'ordered'; i++)
    tick(s);
  expect(s.transfers.trips[0].phase).toBe('departed');
  return s.transfers.trips[0];
}

const fines = (s: GameState, tripId: string) =>
  s.ledger.entries.filter((e) => e.ref?.startsWith(`zugbildung:${tripId}:`));

describe('Geschobene Übergabe', () => {
  it('erkennt geschobene Abfahrt nach Westen und Osten', () => {
    const { s, c } = atG3();
    expect(codes(s, c, 'westhafen')).toContain('pushed');
    expect(codes(s, c, 'lindenau')).not.toContain('pushed');
    locoWest(c);
    expect(codes(s, c, 'lindenau')).toContain('pushed');
    expect(codes(s, c, 'westhafen')).not.toContain('pushed');
    expect(
      transferFormation(s, c, 'lindenau').violations.find(
        (v) => v.code === 'pushed',
      ),
    ).toMatchObject({ fine: 150, message: PUSHED_MESSAGE });
  });

  it('wertet Tender voraus mit gezogenen Wagen nicht als geschoben', () => {
    const { s, c } = atG3();
    const loco = s.vehicles['lok-01'];
    loco.facing = loco.facing === 1 ? -1 : 1;
    expect(codes(s, c, 'lindenau')).not.toContain('pushed');
  });

  it('bucht die Strafe bei echter Ausfahrt genau einmal, auch nach Laden', () => {
    const { s, c } = atG3();
    locoWest(c);
    const report = register(s, c, 'lindenau');
    const restored = validateSave(structuredClone(s));
    const trip = runToDeparture(restored);
    expect(fines(restored, trip.id)).toMatchObject([{ amount: -report.fine }]);
    expect(fines(restored, trip.id)[0].text).toContain(PUSHED_MESSAGE);
    const again = validateSave(structuredClone(restored));
    for (let i = 0; i < 200; i++) tick(again);
    expect(fines(again, trip.id)).toHaveLength(1);
    expect(
      again.events.filter((e) => e.radio?.role === 'inspector'),
    ).toHaveLength(1);
  });

  it('kostet bei Korrektur, erneutem Klick und Abmelden nichts', () => {
    const { s, c } = atG3();
    register(s, c, 'westhafen');
    register(s, c, 'westhafen');
    expect(s.transfers.trips).toHaveLength(1);
    applyCommand(s, { type: 'cancelTransfer', locomotiveId: 'lok-01' });
    expect(s.ledger.totals.Strafen).toBe(0);
    settle(s, c);
    const report = register(s, c, 'lindenau');
    expect(report.violations.map((v) => v.code)).not.toContain('pushed');
    const trip = runToDeparture(s);
    expect(fines(s, trip.id)[0]?.text ?? '').not.toContain(PUSHED_MESSAGE);
  });

  it('lässt Rangierfahrten mit geschobenen Wagen straffrei', () => {
    const { s, c } = atG3();
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'g3',
      distance: 150,
    });
    s.paused = false;
    settle(s, c);
    expect(s.ledger.totals.Strafen).toBe(0);
    expect(s.transfers.trips).toHaveLength(0);
  });
});
