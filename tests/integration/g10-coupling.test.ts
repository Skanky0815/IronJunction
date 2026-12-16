import { settleShunter } from '../helpers/uncouple';
import { expect, it } from 'vitest';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { applyCommand } from '../../src/simulation/engine';
import { vehiclePoses } from '../../src/simulation/track';
import { couplerPoints } from '../../src/simulation/couplers';
import { validateSave } from '../../src/persistence/save';

it.each([
  [['wagen-04', 'wagen-05', 'wagen-06']],
  [['wagen-01', 'wagen-04']],
  [['wagen-02', 'wagen-05', 'wagen-03']],
])(
  'kuppelt den abgetrennten Verband %s ohne Richtungswechsel wieder an',
  (ids) => {
    const s = g10GameSetup();
    const localIds = s.consists
      .filter((c) => !c.offstage)
      .flatMap((c) => c.vehicleIds);
    s.consists.find((c) => c.id === 'c3')!.vehicleIds = ['lok-01', ...ids];
    s.consists.find((c) => c.id === 'c2')!.vehicleIds = localIds.filter(
      (id) => id !== 'lok-01' && !ids.includes(id),
    );
    const before = vehiclePoses(validateSave(s));
    applyCommand(s, { type: 'split', consistId: 'c3', after: 1 });
    settleShunter(s);
    expect(s.consists.find((c) => c.id === 'c3')!.vehicleIds).toEqual([
      'lok-01',
    ]);
    expect(
      couplerPoints(s).some(
        (p) =>
          p.kind === 'couple' &&
          p.command.type === 'couple' &&
          p.command.at === 'rear',
      ),
    ).toBe(true);
    applyCommand(s, { type: 'couple', consistId: 'c3' });
    settleShunter(s);
    expect(s.consists.find((c) => c.id === 'c3')!.vehicleIds).toEqual([
      'lok-01',
      ...ids,
    ]);
    expect(vehiclePoses(s)).toEqual(
      before.map((p) => ({
        ...p,
        x: expect.closeTo(p.x, 10),
        y: expect.closeTo(p.y, 10),
        distance: expect.closeTo(p.distance, 10),
      })),
    );
    expect(() => validateSave(s)).not.toThrow();
  },
);
