import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { rostockPreview } from '../../src/test-levels/rostock-tank';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import {
  mountAlong,
  hasPlatform,
} from '../../src/simulation/shunter-uncoupling';
import { validateSave } from '../../src/persistence/save';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import {
  kesselAnchors,
  placedKessel,
  isKessel,
} from '../../src/rendering/kessel-model';
import { kesselPlates } from '../../src/rendering/kessel-plate';
import { tankScene } from '../../src/review/asset-lab-bay-tanks';
import { a1CabRoof } from '../../src/rendering/omk-brake-platform';

it.each([false, true])(
  'liefert Rostocker Petroleumwagen mit Bremserhaus %s',
  (cab) => {
    const s = loadingWorld();
    const { model } = rostockPreview(cab);
    expect(offerFor(model)?.suppliers).toEqual(['mecklenburg']);
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const cars = [s.vehicles['kauf-1'], s.vehicles['kauf-2']];
    expect(cars.map((v) => v.number)).toEqual(
      cab ? ['502 057 P', '502 059 P'] : ['502 056 P', '502 058 P'],
    );
    for (const v of cars) {
      expect(v).toMatchObject({
        model,
        brakeCab: cab,
        capacity: 15,
        administration: 'mecklenburg',
      });
      expect(isKessel(v)).toBe(true);
      expect(cargoSpec(model, 'Petroleum')).toMatchObject({
        amount: 15,
        duration: 3600,
      });
      expect(cargoSpec(model, 'Teer')).toBeNull();
      expect(brakeEquipment(v).handWeight).toBe(cab ? 10 : 0);
      expect(vehicleBrakemanParts(v, 1).length > 0).toBe(cab);
      expect(axlesOf(v)).toEqual([-2.25, 2.25]);
      const lines = kesselPlates(cab, v.number, model).flatMap(
        (p) => p.caption?.lines ?? [],
      );
      expect(lines).toEqual(
        expect.arrayContaining([
          'Dieckmann & Betcke',
          'Rostock',
          v.number,
          'Meckl.-Schwerin',
        ]),
      );
    }
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
it.each([false, true])(
  'verbindet Rangierer, Kupplungen und Schlauch in beiden Richtungen, Haus %s',
  (cab) => {
    const s = loadingWorld(),
      v = rostockPreview(cab),
      a = kesselAnchors(cab, v.model);
    s.vehicles[v.id] = v;
    expect(hasPlatform(s, v.id)).toBe(true);
    for (const end of [-1, 1] as const) {
      expect(a['couplingTrigger:' + end].x).toBeCloseTo((end * v.length) / 2);
      expect(shunterAnchor(v, end)).toEqual(a['shunter:' + end]);
      for (const facing of [-1, 1] as const) {
        v.facing = facing;
        expect(
          mountAlong(s, [v.id], { id: v.id, index: 0, end, y: 1, side: 1 }),
        ).toBeCloseTo(v.length / 2 - facing * a['shunter:' + end].x);
      }
      const scene = (elapsed: number) =>
        tankScene(v, Math.PI, {
          value: end === 1 ? 'doorRight' : 'doorLeft',
          elapsed,
          swingDirection: 'auto',
        });
      expect(scene(0)[0].shapes).toHaveLength(0);
      expect(scene(4)[0].shapes.length).toBeGreaterThan(0);
      expect(scene(8)[0].shapes).toHaveLength(0);
    }
    const roof = placedKessel(cab, 0, v.number, v.model).find((p) =>
      p.id.endsWith(':brake-cab-roof'),
    );
    expect(roof?.shapes).toEqual(cab ? a1CabRoof() : undefined);
  },
);
