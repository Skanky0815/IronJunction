import { describe, expect, it } from 'vitest';
import {
  placedS4Parts,
  placedS4MovingParts,
  placedVIIIV1Parts,
  placedVIIIV1MovingParts,
  placedXIIH2Parts,
  placedXIIH2MovingParts,
  placedP41Parts,
  placedS2Parts,
  placedP7Parts,
  placedP10Parts,
  placedS7Parts,
  placedP6Parts,
  placedP42Parts,
  placedS52Parts,
  placedS6Parts,
  placedS10Parts,
  placedS101Parts,
  placedS102Parts,
  placedS51Parts,
  placedP41MovingParts,
  placedS2MovingParts,
  placedP7MovingParts,
  placedP10MovingParts,
  placedS7MovingParts,
  placedP6MovingParts,
  placedP42MovingParts,
  placedS52MovingParts,
  placedS6MovingParts,
  placedS10MovingParts,
  placedS101MovingParts,
  placedS102MovingParts,
  placedS51MovingParts,
  placedS3Parts,
  placedS3MovingParts,
  isS3MovingPart,
} from '../../src/rendering/s3-model';
import {
  S3,
  S4,
  S51,
  VIIIV1,
  XIIH2,
  P41,
  S2,
  P7,
  P10,
  S7,
  P6,
  P42,
  S52,
  S6,
  S10,
  S101,
  S102,
} from '../../src/shared/s3-geometry';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';

describe.each([
  ['Preußische S 2', S2, S2.shift, placedS2Parts, placedS2MovingParts],
  ['Preußische P 7', P7, P7.shift, placedP7Parts, placedP7MovingParts],
  ['Preußische P 10', P10, P10.shift, placedP10Parts, placedP10MovingParts],
  ['Preußische S 7', S7, S7.shift, placedS7Parts, placedS7MovingParts],
  ['Preußische P 6', P6, P6.shift, placedP6Parts, placedP6MovingParts],
  ['Preußische S 3', S3, 0, placedS3Parts, placedS3MovingParts],
  ['Preußische S 4', S4, S4.shift, placedS4Parts, placedS4MovingParts],
  [
    'Sächsische VIII V1',
    VIIIV1,
    VIIIV1.shift,
    placedVIIIV1Parts,
    placedVIIIV1MovingParts,
  ],
  [
    'Sächsische XII H2',
    XIIH2,
    XIIH2.shift,
    placedXIIH2Parts,
    placedXIIH2MovingParts,
  ],
  ['Preußische P 4.1', P41, P41.shift, placedP41Parts, placedP41MovingParts],
  ['Preußische P 4.2', P42, P42.shift, placedP42Parts, placedP42MovingParts],
  ['Preußische S 5.2', S52, S52.shift, placedS52Parts, placedS52MovingParts],
  ['Preußische S 6', S6, S6.shift, placedS6Parts, placedS6MovingParts],
  ['Preußische S 10', S10, S10.shift, placedS10Parts, placedS10MovingParts],
  [
    'Preußische S 10.1',
    S101,
    S101.shift,
    placedS101Parts,
    placedS101MovingParts,
  ],
  [
    'Preußische S 10.2',
    S102,
    S102.shift,
    placedS102Parts,
    placedS102MovingParts,
  ],
  ['Preußische S 5.1', S51, S51.shift, placedS51Parts, placedS51MovingParts],
] as const)('%s', (model, spec, shift, parts, movingParts) => {
  it.each([0, Math.PI])(
    'dreht die Versorgungsanschlüsse bei %s mit',
    (angle) => {
      for (const [anchors, at] of [
        [waterFillingAnchors, spec.water],
        [coalFillingAnchors, spec.coal],
        [sandFillingAnchors, spec.sand],
      ] as const) {
        const [a] = anchors(model, { x: 10, y: 2, angle });
        expect(a.position.x).toBeCloseTo(10 + Math.cos(angle) * (at.x + shift));
        expect(a.position.z).toBe(at.z);
      }
    },
  );
  it.each(['engine', 'tender'] as const)(
    'animiert alle beweglichen Teile am %s',
    (unit) => {
      const rest = parts(0, unit).filter(isS3MovingPart);
      const moving = movingParts(0, { rotation: 1, water: 1, sand: 1 }, unit);
      expect(moving.map((p) => p.id)).toEqual(rest.map((p) => p.id));
      expect(moving.some((p) => p.id.endsWith(':spokes'))).toBe(true);
      for (const suffix of unit === 'engine'
        ? ['sand-lid', 'connecting-rod:1', 'coupling-rods:-1']
        : ['water-lid']) {
        const idx = rest.findIndex((p) => p.id.endsWith(suffix));
        expect(idx).toBeGreaterThanOrEqual(0);
        expect(moving[idx]).not.toEqual(rest[idx]);
      }
    },
  );
});
