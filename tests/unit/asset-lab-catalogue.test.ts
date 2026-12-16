import {
  finishedLocomotive,
  finishedWagon,
} from '../../src/simulation/finished-vehicles';
import { describe, it, expect } from 'vitest';
import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVariantOptions } from '../../src/simulation/vehicle-variants';
describe('gemeinsamer Objektkatalog der Dev-Seite', () => {
  it('enthält nur fertig modellierte Fahrzeuge einschließlich zulässiger Bremserhausvarianten', () => {
    const models = new Set(
      Object.values(LAB_CATALOGUE)
        .filter((d) => d.vehicle)
        .map((d) => d.vehicle!().model),
    );
    const finishedLocomotives = locomotiveClasses.filter(finishedLocomotive);
    expect(
      Object.keys(LAB_CATALOGUE)
        .filter((key) => key.startsWith('loco:'))
        .sort(),
    ).toEqual(finishedLocomotives.map((c) => `loco:${c.key}`).sort());
    for (const c of [
      ...finishedLocomotives,
      ...wagonClasses.filter(finishedWagon),
    ])
      expect(models.has(c.model), c.model).toBe(true);
    for (const c of wagonClasses.filter(finishedWagon))
      for (const cab of wagonVariantOptions(c).brakeCab) {
        const d = LAB_CATALOGUE[`wagon:${c.key}:${cab ? 'cab' : 'plain'}`];
        expect(d.vehicle!().brakeCab).toBe(cab || c.cab === 'always');
      }
  });
  it('baut alle angebotenen Fahrzeuge mit ihren eigenen metrischen Maßen', () => {
    for (const d of Object.values(LAB_CATALOGUE))
      if (d.vehicle) {
        const v = d.vehicle();
        expect(Number.isFinite(v.length) && v.length > 0, d.label).toBe(true);
        expect(v.kind).toMatch(/locomotive|wagon|coach/);
      }
  });
  it('bietet Gleise, Weichen, alle Signal-/Tafelbauformen, Gebäude und Natur als Daten an', () => {
    for (const key of [
      'track:straight',
      'track:curve',
      'turnout:W12',
      'signal:semaphore1',
      'signal:semaphore2',
      'signal:ground',
      'signal:distant',
      'marker:stop',
      'marker:shuntLimit',
      'marker:bufferStop',
      'lantern:left',
      'lantern:right',
      'interlocking',
      'sawmill',
      'quarry',
      'block-post:complete',
      'block-post:steep',
      'signal-box:standard',
      'signal-box:compact',
      'sawmill:complete',
      'quarry:overheadPlant',
      'tree:oak-model',
      'tree:oak-autumn-model',
      'tree:maple-model',
      'tree:beech-model',
      'tree:birch-model',
      'tree:spruce-model',
      'tree:understory-hazel-model',
      'tree:understory-bramble-model',
      'tree:understory-sapling-model',
      'forest:woodland-model',
    ])
      expect(LAB_CATALOGUE[key], key).toBeDefined();
  });
});
