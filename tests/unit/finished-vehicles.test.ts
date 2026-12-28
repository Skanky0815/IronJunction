import { railwayIds } from '../../src/shared/railways';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { FISCHWAGEN } from '../../src/shared/fischwagen-geometry';
import { describe, expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  finishedLocomotive,
  finishedWagon,
} from '../../src/simulation/finished-vehicles';
import {
  locomotiveClass,
  locomotiveClasses,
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
  it('offers the Saxon fish wagon without adding it to the starting fleet', () => {
    const s = createGame();
    const models = [
      ...Object.values(s.vehicles).map((v) => v.model),
      ...offers().map((o) => o.model),
    ];
    for (const model of models) expect(ready(model), model).toBe(true);
    expect(models).toContain(FISCHWAGEN.model);
    expect(Object.values(s.vehicles).map((v) => v.model)).not.toContain(
      FISCHWAGEN.model,
    );
    expect(
      catalogEntries()
        .map((e) => e.portrait.model)
        .filter((model) => !ready(model)),
    ).toEqual([]);
    expect(
      fleetEntries
        .flatMap((e) => e.variants)
        .find((v) => v.model === FISCHWAGEN.model),
    ).toMatchObject({
      suppliers: ['sachsen'],
      purchasable: true,
    });
    expect(s.version).toBe(SAVE_VERSION);
    expect(validateSave(s)).toEqual(s);
    expect(s.vehicles[s.express!.locomotiveId].model).toBe('Preußische P 8');
    expect(
      Object.values(s.vehicles).some(
        (v) => v.model === 'PwPost · Gepäck- und Postwagen',
      ),
    ).toBe(true);
  });

  it('führt fertige Lokomotiven im Katalog und bietet sie bei Diensteintrag zum Kauf an', () => {
    const catalogue = new Set(catalogEntries().map((e) => e.portrait.model));
    const fleet = fleetEntries
      .filter((e) => e.group === 'locomotives')
      .flatMap((e) => e.variants);
    for (const c of locomotiveClasses) {
      const finished = finishedLocomotive(c);
      const purchasable = finished && c.categories.length > 0;
      const offer = offerFor(c.model);
      const variant = fleet.find((v) => v.model === c.model);
      expect(catalogue.has(c.model), c.model).toBe(finished);
      expect(!!variant, c.model).toBe(finished);
      expect(!!offer, c.model).toBe(purchasable);
      if (variant) expect(variant.purchasable, c.model).toBe(purchasable);
      if (offer) expect(variant?.suppliers, c.model).toEqual(offer.suppliers);
    }
  });

  it('setzt die G 10 im Militärsonderzug ein', () => {
    const s = createGame();
    expect(s.vehicles[s.special!.locomotiveId].model).toBe('Preußische G 10');
  });

  it.each([
    'PwPost · Gepäck- und Postwagen',
    'Post · Bahnpostwagen der Reichspost',
    'Post4ü · Bahnpostwagen der Reichspost mit Faltenbalg',
  ])('offers %s through every state railway', (model) => {
    expect(offerFor(model)).toMatchObject({
      kind: 'coach',
      suppliers: railwayIds,
    });
    expect(
      catalogEntries().find((e) => e.portrait.model === model)?.suppliers,
    ).toEqual(railwayIds);
  });

  it('retains the finished covered wagon', () => {
    expect(offerFor('G · Gedeckter Verbandswagen')).toBeDefined();
  });
});
