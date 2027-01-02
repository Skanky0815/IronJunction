import { isPtl } from '../../src/shared/ptl-geometry';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { LOCO_PAINT } from '../../src/rendering/loco-paint';
import { describe, expect, it } from 'vitest';
import { mountedShunter } from '../../src/rendering/personnel-mounts';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { finishedLocomotive } from '../../src/simulation/finished-vehicles';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import {
  standardVariant,
  wagonVariantOptions,
} from '../../src/simulation/vehicle-variants';
import {
  uncouplingTimes,
  shunterWagon,
} from '../../src/simulation/shunter-uncoupling';
import { SHUNTER_PLATFORMS } from '../../src/shared/shunter-platforms';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { ridingSpot, shunterSpot } from '../../src/rendering/shunter-spot';

function sample() {
  const s = createWorld();
  const c = s.consists.find((c) => c.id === 'c1')!;
  const wagons = s.consists.find((c) => c.id === 'c3')!;
  c.vehicleIds = [...wagons.vehicleIds, ...c.vehicleIds];
  wagons.vehicleIds = [];
  c.movementMode = 'shunt';
  return { s, c };
}

describe('Rangierer auf der Wagenbühne (#251)', () => {
  it('fährt auf dem lokfernsten Wagen mit, im Stand wie in Fahrt', () => {
    const { s, c } = sample();
    const outer = c.vehicleIds[0];
    const end = s.vehicles[outer].facing;
    expect(shunterWagon(s, c)).toMatchObject({ id: outer, end });
    c.speed = 1;
    expect(shunterSpot(s, c)).toEqual({
      kind: 'mounted',
      vehicleId: outer,
      end,
      y: end,
    });
  });

  it.each([-1, 1] as const)(
    'steht seitlich und blickt auf Seite %i in Fahrtrichtung',
    (side) => {
      const { s, c } = sample();
      for (const facing of [-1, 1] as const) {
        const parts = mountedShunter({ x: 2, y: side, z: 0.6 }, facing);
        const head = parts.find((p) => p.id.endsWith(':head'))!;
        const torso = parts.find((p) => p.id.endsWith(':torso'))!;
        expect(Math.sin(torso.angle)).toBeCloseTo(-side);
        expect(Math.cos(head.angle)).toBeCloseTo(facing);
      }
      const before = ridingSpot(s, c, shunterSpot(s, c)!);
      applyCommand(s, { type: 'reverse', consistId: c.id });
      const after = ridingSpot(s, c, shunterSpot(s, c)!);
      expect((before.rig.look ?? 0) + (before.rig.yaw ?? 0)).toBe(Math.PI / 2);
      expect((after.rig.look ?? 0) + (after.rig.yaw ?? 0)).toBe(-Math.PI / 2);
    },
  );

  it.each(['couple', 'split'] as const)(
    'richtet sich vor dem Rückweg auf (%s)',
    (kind) => {
      const { s, c } = sample();
      const mount = shunterWagon(s, c)!;
      c.uncoupling = {
        ...(kind === 'couple' ? { kind } : {}),
        after: 1,
        elapsed: 0,
        walk: 1,
        back: s.vehicles[mount.id].length,
        fromId: c.vehicleIds[1],
        wagonId: mount.id,
        end: mount.end,
        side: mount.y,
        split: true,
        vehicleIds: [...c.vehicleIds],
      };
      const u = c.uncoupling;
      const t = uncouplingTimes(u);
      const spot = (time: number) => {
        u.elapsed = t.out + time;
        const frame = shunterSpot(s, c);
        if (frame?.kind !== 'ground') throw Error('Rangierer fehlt');
        return frame;
      };
      const bent = spot(0);
      const rising = spot(0.25);
      expect(rising.pose).toBe('stand');
      expect(rising.along).toBe(bent.along);
      expect(rising.rig.lean).toBeLessThan(bent.rig.lean);
      expect(spot(0.5).rig.lean).toBeCloseTo(0.04);
      expect(spot(0.6).along).toBeLessThan(bent.along);
    },
  );

  it('steht beim Ziehen am Schluss, auf dem lokfernen Ende', () => {
    const { s, c } = sample();
    c.vehicleIds.reverse();
    const outer = c.vehicleIds.at(-1)!;
    expect(shunterWagon(s, c)).toMatchObject({
      id: outer,
      end: -s.vehicles[outer].facing,
    });
  });

  it('folgt einem Richtungswechsel ohne Verdopplung', () => {
    const { s, c } = sample();
    const before = shunterWagon(s, c)!;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    const after = shunterWagon(s, c)!;
    expect(after.id).toBe(before.id);
    expect(after.end).toBe(before.end);
  });

  it.each(['train', 'offstage', 'ohne-lok'] as const)(
    'zeigt keinen Rangierer bei %s',
    (reason) => {
      const { s, c } = sample();
      if (reason === 'train') c.movementMode = 'train';
      if (reason === 'offstage') c.offstage = 'Lindenau';
      if (reason === 'ohne-lok') c.vehicleIds.pop();
      expect(shunterWagon(s, c)).toBeNull();
    },
  );

  it('prüft die Rangiertritte beider Richtungen und die einzige Plattform des Aussichtswagens', () => {
    for (const spec of wagonClasses)
      for (const brakeCab of wagonVariantOptions(spec).brakeCab) {
        const v = wagonVehicle(
          spec,
          { id: 'personal', number: '1', owner: 'K.P.E.V.' },
          { ...standardVariant, brakeCab },
        );
        for (const end of [-1, 1] as const) {
          const stand = wagonPersonnelAnchor(v, end);
          expect(!!stand, `${spec.key}:${end}`).toBe(
            SHUNTER_PLATFORMS.has(spec.key),
          );
          if (!stand) continue;
          if (spec.key === 'old91')
            expect(stand).toEqual({ x: -4.91, y: end * 1.55, z: 0.605 });
          else expect(stand.x * end, spec.key).toBeGreaterThan(0);
          for (const facing of [-1, 1] as const) {
            const rider = mountedShunter(stand, facing, rideStyle(v, end));
            const head = rider.find((p) => p.id.endsWith(':head'))!;
            expect(Math.cos(head.angle), spec.key).toBeCloseTo(facing);
            expect(rider.filter((p) => p.id.includes(':boot:'))).toHaveLength(
              2,
            );
          }
        }
      }
  });

  it('lässt ohne Trittanker am lokfernsten Wagen keine Figur erscheinen', () => {
    const { s, c } = sample();
    s.vehicles[c.vehicleIds[0]].model = 'Prüfwagen ohne Trittanker';
    expect(shunterWagon(s, c)).toBeNull();
  });
});

describe('Rangierer-Slot der Loks (#251)', () => {
  it('verankert die Tritte der Schlepptenderloks mittig auf genau einer Halterung', async () => {
    const { SHUNTER_LOCO_SLOTS } =
      await import('../../src/shared/shunter-platforms');
    const { locoShuntingSteps } =
      await import('../../src/rendering/loco-shunting-steps');
    const finishedModels = locomotiveClasses.filter(finishedLocomotive);
    expect(Object.keys(SHUNTER_LOCO_SLOTS).sort()).toEqual(
      finishedModels.map((c) => c.model).sort(),
    );
    for (const { model, tender } of finishedModels) {
      const slots = SHUNTER_LOCO_SLOTS[model];
      const parts = locoShuntingSteps(model, 'lok', false);
      if (!tender) {
        expect(parts).toHaveLength(0);
        if (isPtl(model)) {
          expect(slots.front).toEqual({ ...slots.rear, x: -slots.rear.x });
          expect(slots.front.z).toBeCloseTo(1.264);
        } else if (model === 'Bayerische D XI') {
          expect(slots.front.x).toBeCloseTo(2.12);
          expect(slots.rear.x).toBeCloseTo(-2.96);
        } else expect(slots.front).toEqual(slots.rear);
        expect(slots.front.beam).toBeNull();
        continue;
      }
      expect(slots.front.beam).toBeNull();
      if (
        model === 'Sächsische XVIII H' ||
        model === 'Bayerische S 3/6' ||
        model === 'Bayerische P 3/5 N' ||
        model === 'Bayerische G 3/4 H' ||
        model === 'Bayerische G 5/5'
      ) {
        expect(parts).toHaveLength(0);
        expect(slots.rear.beam).toBeNull();
        const { placedXviiih } =
          await import('../../src/rendering/xviiih-model');
        const { placedS36 } = await import('../../src/rendering/s36-model');
        const { placedP35n } = await import('../../src/rendering/p35n-model');
        const { placedG34h } = await import('../../src/rendering/g34h-model');
        const { placedBay55 } = await import('../../src/rendering/bay55-model');
        const place = {
          'Sächsische XVIII H': placedXviiih,
          'Bayerische S 3/6': placedS36,
          'Bayerische P 3/5 N': placedP35n,
          'Bayerische G 3/4 H': placedG34h,
          'Bayerische G 5/5': placedBay55,
        }[model];
        const shapes = place().flatMap((q) => q.shapes);
        for (const slot of [slots.front, slots.rear]) {
          const centerY =
            slot === slots.front &&
            model !== 'Bayerische S 3/6' &&
            model !== 'Sächsische XVIII H'
              ? 1.46
              : slot.y;
          const plates = shapes.filter(
            (q) =>
              q.kind === 'box' &&
              Math.abs(q.from.x + q.size.x / 2 - slot.x) < 0.02 &&
              Math.abs(Math.abs(q.from.y + q.size.y / 2) - centerY) < 0.001 &&
              Math.abs(centerY - slot.y) < q.size.y / 2 &&
              Math.abs(q.from.z + q.size.z - slot.z) < 0.001,
          );
          expect(plates).toHaveLength(2);
        }
        continue;
      }
      expect(parts, model).toHaveLength(1);
      {
        const slot = slots.rear;
        const part = parts[0];
        expect(part.origin.x).toBe(slot.beam);
        expect(part.shapes.every((s) => s.color === LOCO_PAINT.red)).toBe(true);
        const plates = part.shapes.filter((s) => s.kind === 'box');
        expect(plates).toHaveLength(2);
        for (const plate of plates) {
          expect(plate.from.z + plate.size.z).toBeCloseTo(slot.z);
          expect(Math.abs(plate.from.y + plate.size.y / 2)).toBeCloseTo(slot.y);
        }
        expect(
          part.shapes.filter(
            (s) => s.kind === 'tube' && s.from.z > slot.z && s.to.z < slot.z,
          ),
        ).toHaveLength(2);
      }
    }
  });
});
