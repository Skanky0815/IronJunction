import { expect, it } from 'vitest';
import { DII } from '../../src/shared/dii-geometry';
import { diiAnchors } from '../../src/rendering/dii-gear';
import { placedDii, diiLabels } from '../../src/rendering/dii-model';
import {
  assemblyAnchor,
  type Vec3,
} from '../../src/rendering/modular/assembly';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { exhaustKind } from '../../src/ui/sound/loco-hearing';
import { steamPoints } from '../../src/rendering/steam/steam-points';

const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z);
it.each([-1, 1])(
  'hält die D-II-Steuerung bei einer Umdrehung in Richtung %i zusammen',
  (direction) => {
    for (let i = 0; i <= 180; i++) {
      const a = diiAnchors((direction * i * Math.PI) / 90);
      for (const s of [-1, 1]) {
        const at = (name: string) => a[name + ':' + s];
        expect(distance(at('pin:1'), at('cross'))).toBeCloseTo(1.9, 6);
        expect(distance(at('pin:0'), at('pin:2'))).toBeCloseTo(3.6, 6);
        expect(distance(at('joint'), at('upper'))).toBeCloseTo(1.13, 6);
        expect(distance(at('lower'), at('union'))).toBeCloseTo(0.5, 5);
        expect(distance(at('bottom'), at('eccentric'))).toBeCloseTo(1, 6);
        expect(at('slide').x + 0.76).toBeGreaterThan(2.38);
      }
    }
  },
);
it.each([0, Math.PI, 0.46])(
  'richtet Bunker, Deckel und Einstieg der D II bei %f rad aus',
  (angle) => {
    const pose = { x: 0, y: 0, angle };
    const parts = placedDii(angle, 0, 'model', {
      entry: 1,
      coal: 1,
      water: 1,
      sand: 1,
      door: 1,
      cleaning: 0,
    });
    const anchor = (id: string) => assemblyAnchor(parts, 'dii', id)!;
    expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
    expect(coalFillingAnchors(DII.model, pose).map((q) => q.position)).toEqual([
      anchor('coal:-1'),
    ]);
    expect(sandFillingAnchors(DII.model, pose)[0].position).toEqual(
      anchor('sand'),
    );
    expect(waterFillingAnchors(DII.model, pose).map((q) => q.position)).toEqual(
      [anchor('water:-1'), anchor('water:1')],
    );
    for (const id of ['sand', 'coal:-1', 'water:-1', 'water:1']) {
      const lid = parts.find((q) => q.id === 'dii:hatch:' + id)!;
      expect(lid.position).toEqual(anchor('hatch:' + id));
    }
    for (const s of [-1, 1]) {
      const door = parts.find((q) => q.id === 'dii:entry-door:' + s)!;
      expect(door.position).toEqual(anchor('door:hinge:' + s));
      expect(door.angle).toBeCloseTo(angle - (s * Math.PI) / 2);
    }
  },
);
it('nutzt die kleine Tenderlok und den Treibradradius der D II für den Auspuffschlag', () => {
  expect(exhaustKind(DII)).toBe('tank');
  expect(steamPoints(DII).radius).toBe(0.608);
});

it('trägt die Betriebsnummer der 2419 oder der gekauften Maschine auf dem Wasserkasten', () => {
  expect(diiLabels()[0][0]).toBe('2419');
  expect(diiLabels('D II · 7103')[0][0]).toBe('7103');
  expect(diiLabels('D II · 10000')[0][3]).toBeLessThan(diiLabels()[0][3]);
});
