import { fleetEntries } from '../../src/ui/landing/fleet-data';
import { FISCHWAGEN } from '../../src/shared/fischwagen-geometry';
import { describe, expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  finishedLocomotive,
  finishedWagon,
} from '../../src/simulation/finished-vehicles';
import {
  locomotiveClass,
  classesFor,
} from '../../src/simulation/locomotive-classes';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { offers, offerFor } from '../../src/simulation/procurement';
import { catalogEntries } from '../../src/ui/catalog/catalog-source';
import { validateSave, SAVE_VERSION } from '../../src/persistence/save';

function ready(model: string) {
  const locomotive = locomotiveClass(model);
  const wagon = wagonClass(model);
  return locomotive
    ? finishedLocomotive(locomotive)
    : !!wagon && finishedWagon(wagon);
}

describe('fertig modellierte Fahrzeugflotte', () => {
  it('keeps the guest fish wagon exclusive to the catalogue', () => {
    const s = createGame();
    const models = [
      ...Object.values(s.vehicles).map((v) => v.model),
      ...offers().map((o) => o.model),
    ];
    for (const model of models) expect(ready(model), model).toBe(true);
    expect(models).not.toContain(FISCHWAGEN.model);
    expect(
      catalogEntries()
        .map((e) => e.portrait.model)
        .filter((model) => !ready(model)),
    ).toEqual([FISCHWAGEN.model]);
    expect(s.version).toBe(SAVE_VERSION);
    expect(validateSave(s)).toEqual(s);
    expect(s.vehicles[s.express!.locomotiveId].model).toBe('Preußische P 8');
    expect(
      Object.values(s.vehicles).some(
        (v) => v.model === 'PwPost · Gepäck- und Postwagen',
      ),
    ).toBe(true);
  });

  it('führt die G 10 im Kaufangebot und im Militärsonderzug', () => {
    const model = 'Preußische G 10';
    const fleet = fleetEntries.find(
      (e) =>
        e.group === 'locomotives' && e.variants.some((v) => v.model === model),
    );
    expect(fleet?.variants).toContainEqual(
      expect.objectContaining({
        model,
        purchasable: true,
        suppliers: offerFor(model)?.suppliers,
      }),
    );
    expect(catalogEntries().some((e) => e.portrait.model === model)).toBe(true);
    const s = createGame();
    expect(s.vehicles[s.special!.locomotiveId].model).toBe(model);
  });
  it.each([
    'Preußische G 7.1',
    'Preußische T 9.3',
    'Post · Bahnpostwagen der Reichspost',
  ])('does not offer unfinished %s', (model) => {
    expect(offerFor(model)).toBeNull();
    expect(catalogEntries().some((e) => e.portrait.model === model)).toBe(
      false,
    );
  });

  it('retains the finished covered wagon and constrains locomotive choices', () => {
    expect(offerFor('G · Gedeckter Verbandswagen')).toBeDefined();
    expect(classesFor('D').map((c) => c.short)).toEqual(['S 9', 'P 8', 'T 11']);
    expect(classesFor('Dg').map((c) => c.short)).toEqual(['G 8.1', 'G 10']);
    expect(classesFor('Üb').map((c) => c.short)).toEqual([
      'G 3',
      'G 8.1',
      'T 11',
      'T 16.1',
    ]);
  });
});
