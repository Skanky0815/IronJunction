import { rideStyle } from '../../src/rendering/shunter-ride';
import { placedFlatWagon } from '../../src/rendering/flat-wagon-model';
import { it, expect } from 'vitest';
import { level } from '../../src/test-levels/levels/sax447';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import {
  sax416Wagon,
  sax322Wagon,
  sax316Wagon,
  saxGmWagon,
  sax349Wagon,
  sax447Wagon,
  sax484Wagon,
} from '../../src/review/sax447';
import { flatWagonAnchors } from '../../src/rendering/flat-wagon-model';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { offerFor } from '../../src/simulation/procurement';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
it('besetzt die offenen Sitze beider Wagenrichtungen nur bei Zugfahrt', () => {
  const s = level.build(),
    c = s.consists[0];
  expect(
    trainBrakemen(s, c).filter((m) => m.vehicleId.startsWith('sax447')),
  ).toEqual([
    { vehicleId: 'sax447-21522', toward: 1 },
    { vehicleId: 'sax447-21524', toward: -1 },
  ]);
  c.movementMode = 'shunt';
  expect(trainBrakemen(s, c)).toEqual([]);
});
it.each([false, true])(
  'O2 mit Sitz %s verbindet Rangiertritte, Besetzung und Achssound',
  (seat) => {
    const v = sax447Wagon(seat, 'half'),
      a = flatWagonAnchors(seat ? 'sax447-cab' : 'sax447');
    expect(offerFor(v.model)).toMatchObject({
      suppliers: ['sachsen'],
      price: seat ? 3300 : 3000,
    });
    expect(brakeEquipment(v)).toMatchObject({
      handWeight: seat ? 8 : 0,
      openStand: seat,
    });
    expect(axlesOf(v)).toEqual([-1.5, 1.5]);
    expect(flatWagonLoad(v)).toEqual({ bulk: 'coal', fill: 0.5 });
    for (const d of [-1, 1] as const) {
      expect(shunterAnchor(v, d)).toEqual(a['shunter:' + d]);
      expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
      expect(
        vehicleBrakemanParts(v, d).filter((p) => p.id.includes(':boot:')),
      ).toHaveLength(seat ? 2 : 0);
    }
  },
);
it.each([false, true])(
  'Kokswagen mit Sitz %s nutzt Koks, Kohle und beide Radsätze',
  (seat) => {
    const v = sax484Wagon(seat, 'half');
    expect(offerFor(v.model)?.suppliers).toEqual(['sachsen']);
    expect(brakeEquipment(v)).toMatchObject({
      handWeight: seat ? 8 : 0,
      openStand: seat,
    });
    expect(axlesOf(v)).toEqual([-1.5, 1.5]);
    expect(flatWagonLoad(v)).toEqual({ bulk: 'coke', fill: 0.5 });
    expect(flatWagonLoad(sax484Wagon(seat, 'coal'))).toEqual({
      bulk: 'coal',
      fill: 1,
    });
    expect(
      vehicleBrakemanParts(v, 1).filter((p) => p.id.includes(':boot:')),
    ).toHaveLength(seat ? 2 : 0);
    for (const d of [-1, 1] as const)
      expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
  },
);
it.each([false, true])(
  'G mit Sitz %s verbindet Rangiertritte, Besetzung und Achssound',
  (seat) => {
    const v = sax349Wagon(seat, 'grain'),
      a = flatWagonAnchors(seat ? 'sax349-cab' : 'sax349');
    expect(offerFor(v.model)).toMatchObject({
      suppliers: ['sachsen'],
    });
    expect(brakeEquipment(v)).toMatchObject({
      handWeight: seat ? 8 : 0,
      openStand: seat,
    });
    expect(axlesOf(v)).toEqual([-1.5, 1.5]);
    expect(flatWagonLoad(v)).toEqual('grain');
    for (const d of [-1, 1] as const) {
      expect(shunterAnchor(v, d)).toEqual(a['shunter:' + d]);
      expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
      expect(
        vehicleBrakemanParts(v, d).filter((p) => p.id.includes(':boot:')),
      ).toHaveLength(seat ? 2 : 0);
    }
  },
);
it.each([false, true])(
  'G2 mit Bremserhaus %s verbindet Rangiertritte, Besetzung und Achssound',
  (cab) => {
    const v = sax322Wagon(cab, 'grain'),
      a = flatWagonAnchors(cab ? 'sax322-cab' : 'sax322');
    expect(offerFor(v.model)).toMatchObject({
      suppliers: ['sachsen'],
    });
    expect(brakeEquipment(v)).toMatchObject({
      handWeight: cab ? 10 : 0,
      openStand: false,
    });
    expect(axlesOf(v)).toEqual([-2, 2]);
    if (cab) {
      expect(rideStyle(v, 1)).toBe('ladder-wide');
      expect(shunterAnchor(v, 1)).toMatchObject({ y: 1.35, z: 0.725 });
    }
    expect(flatWagonLoad(v)).toEqual('grain');
    for (const d of [-1, 1] as const) {
      expect(shunterAnchor(v, d)).toEqual(a['shunter:' + d]);
      expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
      expect(
        vehicleBrakemanParts(v, d).filter((p) => p.id.includes(':boot:')),
      ).toHaveLength(cab ? 2 : 0);
    }
  },
);

it.each(['sax316', 'sax316gm'] as const)(
  '%s verbindet Rangiertritte, Besetzung und Achssound',
  (sheet) => {
    for (const cab of [false, true]) {
      const v = (sheet === 'sax316' ? sax316Wagon : saxGmWagon)(cab, 'grain'),
        a = flatWagonAnchors(cab ? `${sheet}-cab` : sheet);
      expect(offerFor(v.model)).toMatchObject({
        suppliers: ['sachsen'],
      });
      expect(brakeEquipment(v)).toMatchObject({
        handWeight: cab ? 10 : 0,
        openStand: false,
      });
      expect(axlesOf(v)).toEqual([-2.25, 2.25]);
      if (cab) {
        expect(rideStyle(v, 1)).toBe('ladder-wide');
        expect(shunterAnchor(v, 1)).toMatchObject({ y: 1.35, z: 0.725 });
      }
      expect(flatWagonLoad(v)).toEqual('grain');
      for (const d of [-1, 1] as const) {
        expect(shunterAnchor(v, d)).toEqual(a['shunter:' + d]);
        expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
        expect(
          vehicleBrakemanParts(v, d).filter((p) => p.id.includes(':boot:')),
        ).toHaveLength(cab ? 2 : 0);
      }
    }
  },
);

it.each([false, true])(
  'O3 mit Bremserhaus %s verbindet Rangiertritte, Besetzung und Achssound',
  (cab) => {
    const v = sax416Wagon(cab, 'half'),
      a = flatWagonAnchors(cab ? 'sax416-cab' : 'sax416');
    expect(offerFor(v.model)).toMatchObject({
      suppliers: ['sachsen'],
    });
    expect(brakeEquipment(v)).toMatchObject({
      handWeight: cab ? 10 : 0,
      openStand: false,
    });
    expect(axlesOf(v)).toEqual([-2.25, 2.25]);
    if (cab) {
      expect(rideStyle(v, 1)).toBe('deck');
      expect(shunterAnchor(v, 1)).toMatchObject({ y: 0.93, z: 1.305 });
    }
    expect(flatWagonLoad(v)).toEqual({ bulk: 'coal', fill: 0.5 });
    for (const d of [-1, 1] as const) {
      expect(shunterAnchor(v, d)).toEqual(a['shunter:' + d]);
      expect(vehicleTailAnchors(v, d).upper).toHaveLength(2);
      expect(
        vehicleBrakemanParts(v, d).filter((p) => p.id.includes(':boot:')),
      ).toHaveLength(cab ? 2 : 0);
    }
  },
);

it.each(['sax316-cab', 'sax316gm-cab', 'sax322-cab'] as const)(
  'lässt beim Umschlag die Türen am erhöhten Haus %s geschlossen',
  (variant) => {
    const parts = (door: number) =>
      placedFlatWagon(variant, 'grain', 0, door, 1).filter((p) =>
        p.id.startsWith('flat:cab-door:'),
      );
    expect(parts(1)).toHaveLength(2);
    expect(parts(1)).toEqual(parts(0));
  },
);
