import { placedS36 } from '../../src/rendering/s36-model';
import { placedT18 } from '../../src/rendering/t18-model';
import { placedG81Parts } from '../../src/rendering/g81-model';
import { placedP8Parts } from '../../src/rendering/p8-model';
import { placedG3Parts } from '../../src/rendering/g3-model';
import {
  placedG1Parts,
  placedG2Parts,
  placedG41Parts,
  placedG42Parts,
  placedG43Parts,
  placedG54Parts,
  placedG51Parts,
  placedP1Parts,
  placedP2Parts,
  placedP32Parts,
  placedP31Parts,
  placedS1Parts,
} from '../../src/rendering/s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedVIIIV1Parts,
  placedXIIH2Parts,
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
} from '../../src/rendering/s3-model';
import { placedS9Parts } from '../../src/rendering/s9-model';
import { expect, it } from 'vitest';
import { locoSlot } from '../../src/shared/shunter-platforms';
import { point, transform } from '../../src/rendering/modular/assembly';
import { locoRide } from '../../src/rendering/shunter-ride';
import { mountedShunter } from '../../src/rendering/personnel-mounts';
import { placedT3Parts } from '../../src/rendering/t3-model';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { placedT161Parts } from '../../src/rendering/t161-model';

it.each([
  ['Preußische G 3', placedG3Parts],
  ['Preußische G 8.1', placedG81Parts],
  ['Preußische S 1', placedS1Parts],
  ['Preußische S 4', placedS4Parts],
  ['Preußische P 3.1', placedP31Parts],
  ['Preußische S 2', placedS2Parts],
  ['Preußische P 7', placedP7Parts],
  ['Preußische P 10', placedP10Parts],
  ['Preußische S 7', placedS7Parts],
  ['Preußische P 6', placedP6Parts],
  ['Preußische G 1', placedG1Parts],
  ['Preußische G 2', placedG2Parts],
  ['Preußische G 4.1', placedG41Parts],
  ['Preußische G 4.2', placedG42Parts],
  ['Preußische G 4.3', placedG43Parts],
  ['Preußische G 5.4', placedG54Parts],
  ['Preußische G 5.1', placedG51Parts],
  ['Preußische P 1', placedP1Parts],
  ['Preußische P 2', placedP2Parts],
  ['Preußische P 3.2', placedP32Parts],
  ['Sächsische VIII V1', placedVIIIV1Parts],
  ['Sächsische XII H2', placedXIIH2Parts],
  ['Preußische P 4.1', placedP41Parts],
  ['Preußische P 4.2', placedP42Parts],
  ['Oldenburgische P 4.2', placedP42Parts],
  ['Mecklenburgische VII', placedP42Parts],
  ['Preußische S 5.2', placedS52Parts],
  ['Preußische S 6', placedS6Parts],
  ['Preußische S 10', placedS10Parts],
  ['Preußische S 10.1', placedS101Parts],
  ['Preußische S 10.2', placedS102Parts],
  ['Preußische S 5.1', placedS51Parts],
  ['Preußische S 3', placedS3Parts],
  ['Preußische S 9', placedS9Parts],
  ['Bayerische S 3/6', placedS36],
  ['Preußische P 8', placedP8Parts],
  ['Preußische T 3', placedT3Parts],
  ['Preußische T 11', placedT11Parts],
  ['Preußische T 16.1', placedT161Parts],
  ['Preußische T 18', placedT18],
] as const)(
  'places both boots on the cab ladder of %s in either direction',
  (model, build) => {
    const parts = build();
    expect(parts.some((p) => p.id.includes(':shunt-step:front'))).toBe(false);
    for (const side of [-1, 1] as const) {
      const slot = locoSlot(model, 1)!;
      const steps = parts.flatMap((p) =>
        p.shapes.flatMap((s) => {
          if (s.kind !== 'box') return [];
          const from = transform(s.from, p.position, p.angle);
          if (Math.abs(from.z + s.size.z - slot.z) > 1e-6) return [];
          return [{ from, size: s.size }];
        }),
      );
      for (const facing of [-1, 1] as const) {
        const rider = mountedShunter(
          point(slot.x, side * slot.y, slot.z),
          facing,
          locoRide(model, 1),
        );
        const boots = rider.filter((p) => p.id.includes(':boot:'));
        expect(boots).toHaveLength(2);
        for (const boot of boots) {
          const sole = boot.shapes.find((s) => s.kind === 'box')!;
          const foot = transform(
            point(
              sole.from.x + sole.size.x / 2,
              sole.from.y + sole.size.y / 2,
              sole.from.z,
            ),
            boot.position,
            boot.angle,
          );
          expect(foot.z).toBeCloseTo(slot.z);
          expect(
            steps.some(
              ({ from, size }) =>
                foot.x >= from.x &&
                foot.x <= from.x + size.x &&
                foot.y >= from.y &&
                foot.y <= from.y + size.y,
            ),
          ).toBe(true);
        }
        const head = rider.find((p) => p.id.endsWith(':head'))!;
        expect(Math.cos(head.angle)).toBeCloseTo(facing);
      }
    }
  },
);

it.each(['G 3', 'G 8.1', 'P 8', 'S 9', 'T 3', 'T 11', 'T 16.1'])(
  'keeps the torso facing %s while only the head turns',
  (name) => {
    const model = 'Preußische ' + name;
    for (const end of [-1, 1] as const)
      for (const side of [-1, 1] as const) {
        const slot = locoSlot(model, end)!;
        for (const facing of [-1, 1] as const) {
          const rider = mountedShunter(
            point(slot.x, side * slot.y, slot.z),
            facing,
            locoRide(model, end),
          );
          const torso = rider.find((p) => p.id.endsWith(':torso'))!;
          const head = rider.find((p) => p.id.endsWith(':head'))!;
          expect(Math.sin(torso.angle)).toBeCloseTo(-side);
          expect(Math.cos(head.angle)).toBeCloseTo(facing);
        }
      }
  },
);
