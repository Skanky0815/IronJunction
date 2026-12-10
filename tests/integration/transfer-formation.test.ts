import { describe, expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { scenarios } from '../helpers/scenarios';
import { availableBrakemen } from '../../src/simulation/transfer-formation';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { checkTransferFormation } from '../../src/simulation/transfer-formation-departure';
import { validateSave } from '../../src/persistence/save';

function departure() {
  const s = scenarios.t3WithLoadedWagonsAtGravelWorks();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g3',
    distance: 300,
  });
  for (
    let i = 0;
    i < 80000 && (c.journey || c.speed !== 0 || c.target !== null);
    i++
  )
    tick(s);
  const report = transferFormation(s, c, 'lindenau', availableBrakemen(s, c));
  const formation = {
    key: report.key,
    brakemen: report.brakemen,
    acceptViolations: true,
  };
  return { s, c, formation };
}

describe('Bestätigte Zugbildung beim Abfahren', () => {
  it('meldet ohne Zustimmung nicht an und bucht auch beim Abmelden keine Strafe', () => {
    const { s, c, formation } = departure();
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
    });
    expect(s.transfers.trips).toHaveLength(0);
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation,
    });
    expect(s.transfers.trips).toHaveLength(1);
    expect(s.ledger.totals.Strafen).toBe(0);
    applyCommand(s, { type: 'cancelTransfer', locomotiveId: 'lok-01' });
    expect(s.transfers.trips).toHaveLength(0);
    expect(s.ledger.totals.Strafen).toBe(0);
  });

  it('behält nach Laden die Zustimmung und hält bei geänderter Besetzung erneut an', () => {
    const { s, c, formation } = departure();
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation,
    });
    const restored = validateSave(structuredClone(s));
    const train = restored.consists.find((train) => train.id === c.id)!;
    const trip = restored.transfers.trips[0];
    expect(checkTransferFormation(restored, trip, train)).toBe(true);
    trip.formation.brakemen = trip.formation.brakemen.slice(1);
    trip.formation.crewCost = trip.formation.brakemen.length * 5;
    expect(checkTransferFormation(restored, trip, train)).toBe(false);
    expect(train.stopReason).toBe('manual');
    expect(restored.ledger.totals.Strafen).toBe(0);
    expect(validateSave(restored)).toEqual(restored);
  });

  it('kann technische Sperren mit einer Strafzustimmung nicht umgehen', () => {
    const { s, c, formation } = departure();
    c.speed = 1;
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation,
    });
    expect(s.transfers.trips).toHaveLength(0);
    expect(s.events.at(-1)?.message).toContain('anhalten');
    expect(s.ledger.totals.Strafen).toBe(0);
  });

  it('bucht bei echter Ausfahrt genau einmal und nach Laden kein zweites Mal', () => {
    const { s, c, formation } = departure();
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation,
    });
    s.paused = false;
    for (let i = 0; i < 80000 && s.transfers.trips[0].phase === 'ordered'; i++)
      tick(s);
    const trip = s.transfers.trips[0];
    expect(trip.phase).toBe('departed');
    const entries = () =>
      s.ledger.entries.filter((e) =>
        e.ref?.startsWith(`zugbildung:${trip.id}:`),
      );
    expect(entries()).toMatchObject([{ amount: -100 }]);
    const notice = s.events.find((e) => e.radio?.role === 'inspector');
    expect(notice).toMatchObject({
      kind: 'warning',
      radio: {
        from: 'Albrecht von Hagen · Bahnaufsicht',
        speaker: 'albrecht-von-hagen',
      },
    });
    expect(notice?.message).toContain('100 M Strafe');
    expect(notice?.message).toContain('Pwg unmittelbar');
    const restored = validateSave(structuredClone(s));
    for (let i = 0; i < 200; i++) tick(restored);
    expect(
      restored.ledger.entries.filter((e) =>
        e.ref?.startsWith(`zugbildung:${trip.id}:`),
      ),
    ).toMatchObject([{ amount: -100 }]);
    expect(
      restored.events.filter((e) => e.radio?.role === 'inspector'),
    ).toHaveLength(1);
  });
});

describe('Personal je eigener Übergabe', () => {
  it('bucht bestätigte Bremser erst bei Ausfahrt und nach Laden nicht erneut', () => {
    const { s, c } = departure();
    const report = transferFormation(s, c, 'lindenau', [
      'wagen-01',
      'wagen-02',
    ]);
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation: {
        key: report.key,
        brakemen: report.brakemen,
        acceptViolations: true,
      },
    });
    expect(s.transfers.trips[0].formation.crewCost).toBe(10);
    expect(s.ledger.totals.Personal).toBe(0);
    s.paused = false;
    for (let i = 0; i < 80000 && s.transfers.trips[0].phase === 'ordered'; i++)
      tick(s);
    const trip = s.transfers.trips[0];
    expect(trip.phase).toBe('departed');
    expect(s.ledger.totals.Personal).toBe(-10);
    expect(
      s.ledger.entries.filter((e) => e.ref?.startsWith(`bremser:${trip.id}:`)),
    ).toMatchObject([{ category: 'Personal', amount: -10 }]);
    const restored = validateSave(structuredClone(s));
    for (let i = 0; i < 200; i++) tick(restored);
    expect(restored.ledger.totals.Personal).toBe(-10);
    expect(
      restored.ledger.entries.filter((e) =>
        e.ref?.startsWith(`bremser:${trip.id}:`),
      ),
    ).toHaveLength(1);
  });

  it('berechnet beim Abmelden kein Personal', () => {
    const { s, c } = departure();
    const report = transferFormation(s, c, 'lindenau', ['wagen-01']);
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: 'lindenau',
      formation: { ...report, acceptViolations: true },
    });
    expect(s.transfers.trips[0].formation.brakemen).toEqual(['wagen-01']);
    applyCommand(s, { type: 'cancelTransfer', locomotiveId: 'lok-01' });
    expect(s.ledger.totals.Personal).toBe(0);
    expect(s.ledger.entries.some((e) => e.ref?.startsWith('bremser:'))).toBe(
      false,
    );
  });
});
