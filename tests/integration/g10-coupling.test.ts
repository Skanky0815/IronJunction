import { expect, it } from 'vitest';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { applyCommand } from '../../src/simulation/engine';
import { vehiclePoses } from '../../src/simulation/track';
import { couplerPoints } from '../../src/simulation/couplers';
import { validateSave } from '../../src/persistence/save';

it('kuppelt die gerade hinter der Lok abgetrennten G10 ohne Richtungswechsel wieder an', () => {
  const s = g10GameSetup(),
    before = vehiclePoses(s);
  applyCommand(s, { type: 'split', consistId: 'c3', after: 1 });
  expect(s.consists.find((c) => c.id === 'c3')!.vehicleIds).toEqual(['lok-01']);
  expect(
    couplerPoints(s).some(
      (p) =>
        p.kind === 'couple' &&
        p.command.type === 'couple' &&
        p.command.at === 'rear',
    ),
  ).toBe(true);
  applyCommand(s, { type: 'couple', consistId: 'c3' });
  expect(s.consists.find((c) => c.id === 'c3')!.vehicleIds).toEqual([
    'lok-01',
    'wagen-04',
    'wagen-05',
    'wagen-06',
  ]);
  expect(vehiclePoses(s)).toEqual(before);
  expect(() => validateSave(s)).not.toThrow();
});
