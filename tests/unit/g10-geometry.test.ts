import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { g10Parts, placedG10Parts } from '../../src/rendering/g10-model';
import type { G10Variant } from '../../src/rendering/g10-model';
import { g10CouplingTriggers } from '../../src/rendering/g10-coupling-triggers';
import { g10AttachmentAnchors } from '../../src/rendering/g10-attachment-anchors';
import { g10PreviewMotion } from '../../src/review/asset-lab-g10-preview';
import { createWorld } from '../../src/simulation/world';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { validateSave } from '../../src/persistence/save';
import type { LabState } from '../../src/review/asset-lab-state';

const variants: [G10Variant, number][] = [
  ['closed', 9.6],
  ['plain', 9.3],
];
describe.each(variants)('%s', (variant, length) => {
  it.each([0, Math.PI / 7, Math.PI, -Math.PI / 2])(
    'behält Maße und obere Anker bei Drehung %s',
    (angle) => {
      const parts = placedG10Parts(variant, angle);
      const front = assemblyAnchor(parts, 'g10', 'bufferFrontLeft')!,
        rear = assemblyAnchor(parts, 'g10', 'bufferRearLeft')!;
      expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
        length,
        10,
      );
      const axleA = assemblyAnchor(parts, 'g10', 'wheel:-1:1')!,
        axleB = assemblyAnchor(parts, 'g10', 'wheel:1:1')!;
      expect(Math.hypot(axleA.x - axleB.x, axleA.y - axleB.y)).toBeCloseTo(
        4.5,
        10,
      );
      for (const id of [
        'tailFrontLeft',
        'tailFrontRight',
        'tailRearLeft',
        'tailRearRight',
      ])
        expect(assemblyAnchor(parts, 'g10', id)?.z).toBe(3.46);
      expect(assemblyAnchor(parts, 'g10', 'shunterFrontRight')?.z).toBeCloseTo(
        variant === 'closed' ? 1.375 : 0.6,
      );
    },
  );
  it('hält Türen beim Öffnen unverändert und verschiebt nur den Anker', () => {
    const closed = g10Parts(variant),
      open = g10Parts(variant === 'closed' ? 'open' : 'plainOpen');
    const door = (parts: ReturnType<typeof g10Parts>) =>
      parts.find((p) => p.id === 'g10:door:1')!;
    expect(door(open).shapes).toEqual(door(closed).shapes);
    expect(door(open).origin.x - door(closed).origin.x).toBe(1.87);
  });
});
it('trennt Puffertrigger, Zughaken und Rangierertritt', () => {
  for (const cab of [false, true]) {
    const anchors = g10AttachmentAnchors(cab),
      triggers = g10CouplingTriggers(cab);
    expect(triggers).toHaveLength(2);
    expect(triggers[0].outward.x).toBe(-triggers[1].outward.x);
    expect(anchors.shunterFrontRight.y).toBe(cab ? 1.3 : 1.22);
    expect(triggers.every((t) => t.position.z === 1.04 && t.radius > 0)).toBe(
      true,
    );
    const parts = placedG10Parts(cab ? 'closed' : 'plain');
    for (const suffix of ['Front', 'Rear']) {
      const a = assemblyAnchor(parts, 'g10', `couplingTrigger${suffix}`)!,
        b = assemblyAnchor(parts, 'g10', `coupling${suffix}`)!;
      expect(Math.abs(a.x - b.x)).toBeCloseTo(0.2, 10);
    }
  }
});
it('verwendet Zwischenstellungen und richtungsgebundenen Radlauf in der Vorschau', () => {
  const asset = { id: 'G01', kind: 'g10-model:closed', x: 0, y: 0, angle: 0 };
  const state = {
    previewId: 'G01',
    elapsed: 1.5,
    previewValue: 'doorOpen',
    swingDirection: 'auto',
    previews: {},
  } as LabState;
  expect(g10PreviewMotion(asset, state).door).toBeCloseTo(0.5);
  state.elapsed = 3;
  expect(g10PreviewMotion(asset, state).door).toBe(1);
  state.previewValue = 'doorClosed';
  expect(g10PreviewMotion(asset, state).door).toBe(0);
  state.previewValue = 'rolling';
  expect(g10PreviewMotion(asset, state).wheelAngle).toBeLessThan(0);
});
it('erzeugt eine validierte Spielaufstellung mit beiden Ausführungen und Gegenrichtung', () => {
  const s = g10GameSetup();
  expect(() => validateSave(s)).not.toThrow();
  expect(s.paused).toBe(true);
  expect(s.vehicles['wagen-05']).toMatchObject({
    length: 9.3,
    brakeCab: false,
  });
  expect(s.vehicles['wagen-04'].facing).toBe(-s.vehicles['wagen-06'].facing);
  expect(s.version).toBe(createWorld().version);
});
