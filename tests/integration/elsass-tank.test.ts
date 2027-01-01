import { t18Models } from '../../src/shared/t18-geometry';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { T161_EL } from '../../src/shared/t161-geometry';
import {
  placedT161Parts,
  movingT161Parts,
} from '../../src/rendering/t161-model';
import { EL_PLAQUES } from '../../src/rendering/t161-drawing';
import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { cityNumber } from '../../src/shared/t11-geometry';
import { cityLayouts } from '../../src/rendering/t11-layout';
import { validateSave } from '../../src/persistence/save';
import { exhaustKind } from '../../src/ui/sound/loco-hearing';
import { exhaustBeats } from '../../src/shared/exhaust-beats';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { cityPlates } from '../../src/rendering/t11-drawing';

it.each([
  ['t18-elsass', 'T 18', 8419, 27, 0.825, 'express'],
  ['t9el', 'T 9.3', 7051, 132, 0.675, 'tank'],
  ['t161el', 'T 16.1', 8114, 6, 0.675, 'goods'],
  ['t16el', 'T 16', 8105, 12, 0.675, 'goods'],
  ['t12el', 'T 12', 7716, 25, 0.75, 'goods'],
] as const)(
  'versorgt %s mit E.L.-Nummern und radabhängigem Zweizylinderschlag',
  (key, label, start, count, radius, kind) => {
    const s = loadingWorld();
    s.ledger.balance = 400000;
    s.ledger.totals.Fracht = 375000;
    const model =
      key === 't18-elsass'
        ? t18Models.elsass
        : key === 't161el'
          ? T161_EL.model
          : cityLayouts[key].model;
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model, administration: 'elsass' });
    const locos = s.purchases.map(purchasedVehicle);
    expect(locos.map((v) => v.number)).toEqual([
      label + ' · ' + start,
      label + ' · ' + (start + 2),
    ]);
    expect(classAssignment(s, model).number).toBe(label + ' · ' + (start + 1));
    const all = Array.from({ length: count + 4 }, (_, i) =>
      cityNumber(key, 1 + Math.floor(i / 2), i % 2 ? 'service' : 'purchase'),
    );
    expect(new Set(all).size).toBe(all.length);
    for (const v of locos) {
      expect(v.purchaseCost).toBeGreaterThan(0);
      expect(v.operatingCost).toBeGreaterThan(0);
      expect(axlesOf(v)).toHaveLength(
        key === 't18-elsass' ? 7 : key.startsWith('t16') ? 5 : 4,
      );
      expect(steamPoints(v).radius).toBe(radius);
      expect(exhaustBeats(v.model)).toBe(4);
      expect(exhaustKind(v)).toBe(kind);
    }
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(['t9el', 't12el', 't13el', 't14el', 't16el'] as const)(
  'trägt den Kaiseradler auf %s',
  (key) => {
    expect(
      cityPlates(key).filter(([kind]) => kind === 'imperial'),
    ).toHaveLength(1);
  },
);

it('führt Gestänge, Rauchkammertür und Deckel der 8114 auch im bewegten Modell mit', () => {
  const state = { water: 1, coal: 1, sand: 1 };
  const parts = placedT161Parts(0, false, 0.85, state, true);
  const motion = movingT161Parts(0, false, 0.85, state, true);
  expect(EL_PLAQUES.some(([type]) => type === 'imperial')).toBe(true);
  expect(motion.filter((p) => p.id.startsWith('t161:sand-lid:'))).toHaveLength(
    2,
  );
  for (const p of motion) expect(p).toEqual(parts.find((q) => q.id === p.id));
});
