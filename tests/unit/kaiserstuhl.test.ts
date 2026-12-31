import { expect, it } from 'vitest';
import { kaiserstuhlWagon } from '../../src/review/kaiserstuhl';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { offerFor } from '../../src/simulation/procurement';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';

it.each([false, true])(
  'verbindet Kauf, Achssound und Personal der Kaiserstuhlbahn mit Bremserhaus %s',
  (cab) => {
    const v = kaiserstuhlWagon(cab, 'half');
    const a = flatWagonAnchors(cab ? 'seg-cab' : 'seg');
    expect(offerFor(v.model)).toMatchObject({
      suppliers: ['baden'],
      price: cab ? 4200 : 3600,
    });
    expect(axlesOf(v)).toEqual([-2.35, 2.35]);
    expect(flatWagonLoad(v)).toEqual({ bulk: 'coal', fill: 0.5 });
    expect(vehicleBrakemanParts(v, 1).length > 0).toBe(cab);
    for (const d of [-1, 1] as const) {
      expect(shunterAnchor(v, d)).toEqual(a['shunter:' + d]);
      expect(a['axle:' + d].x).toBe(d * 2.35);
      expect(a['buffer:' + d + ':1'].x).toBeCloseTo((d * v.length) / 2);
      expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
    }
  },
);
it.each([false, true])(
  'öffnet beim Entladen nur die Ladeseite der Kaiserstuhlwagen mit Haus %s',
  (cab) => {
    const s = cargoDoorState();
    const o = s.orders.find((o) => o.operation === 'unload')!;
    const id = o.vehicleId;
    s.vehicles[id] = { ...kaiserstuhlWagon(cab, 'coal'), id, facing: 1 };
    const side = cargoDoorStates(s).get(id)!.doorSide;
    for (const facing of [1, -1] as const) {
      s.vehicles[id].facing = facing;
      const state = cargoDoorStates(s).get(id)!;
      expect(state.doorSide).toBe(side * facing);
      const parts = placedFlatWagon(
        cab ? 'seg-cab' : 'seg',
        'empty',
        0,
        state.door,
        state.doorSide,
      );
      for (const d of [-1, 1])
        for (const e of [-1, 1]) {
          const leaf = parts.find(
            (p) => p.id === 'flat:seg:door:' + d + ':' + e,
          )!;
          expect(leaf.angle).toBeCloseTo(
            d === side * facing ? (-e * d * Math.PI) / 2 : 0,
          );
        }
    }
    o.operation = 'load';
    expect(cargoDoorStates(s).has(id)).toBe(false);
  },
);
