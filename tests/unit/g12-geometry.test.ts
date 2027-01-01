import { earlyParts } from '../../src/rendering/g12-drawing';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { vehicleParts } from '../../src/shared/vehicle-parts';
import { regions, earlyModels } from '../../src/shared/g12-family';
import { modelRailways } from '../../src/shared/g12-family';
import { regionalModel } from '../../src/rendering/g12-liveries';
import { g12, saxonTenderExtension } from '../../src/shared/g12-geometry';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { earlyVehicle, g12Vehicle } from '../../src/review/g10l-vehicle';
import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  placedG12Parts,
  placedG12MovingParts,
  isG12MovingPart,
} from '../../src/rendering/g12-model';

describe('G 12 · Magdeburg 5593', () => {
  it.each([0, Math.PI, Math.PI / 5])(
    'keeps the axle chain and external buffers at %f rad',
    (angle) => {
      const parts = placedG12Parts(angle);
      function along(parent: string, key: string) {
        const { x, y } = assemblyAnchor(parts, 'g12:' + parent, key)!;
        return x * Math.cos(angle) + y * Math.sin(angle);
      }
      const chain = [
        along('engine', 'buffer:front:left'),
        along('engine', 'wheel:leading:0:1'),
        ...[4, 3, 2, 1, 0].map((i) =>
          along('engine', 'wheel:engine:' + i + ':1'),
        ),
        ...[2, 1, 0].map((i) => along('tender', 'wheel:tender:' + i + ':1')),
        along('tender', 'buffer:rear:right'),
      ];
      expect(
        chain.slice(1).map((value, i) => Math.round(1000 * (chain[i] - value))),
      ).toEqual([1500, 2500, 1500, 1500, 1500, 1500, 2995, 2400, 1500, 1600]);
    },
  );
  it.each([0, 1.3, -2.2])(
    'keeps the outside cranks on the driving axle at %f rad',
    (rotation) => {
      const moving = placedG12MovingParts(0, { rotation }, 'model');
      expect(moving.map((w) => w.id).sort()).toEqual(
        placedG12Parts()
          .filter(isG12MovingPart)
          .map((w) => w.id)
          .sort(),
      );
      const pins = [1, -1].map((s) =>
        assemblyAnchor(moving, 'g12:cranks:' + s, 'pin:2')!,
      );
      for (const pin of pins)
        expect(Math.hypot(pin.x - 2.2475, pin.z - 0.7)).toBeCloseTo(0.33);
      expect(
        Math.hypot(pins[0].x - pins[1].x, pins[0].z - pins[1].z),
      ).toBeCloseTo(Math.sqrt(3) * 0.33);
    },
  );
});

describe.each(modelRailways)('%s', (r) => {
  it.each([1, -1] as const)('besetzt die G 12 in Richtung %i', (toward) => {
    const v = g12Vehicle(r);
    const ids = locomotivePersonnel(v, true, toward).map((p) => p.id);
    for (const role of ['driver', 'fireman'])
      expect(ids.some((id) => id.startsWith('personnel:' + role))).toBe(true);
    expect(shunterAnchor(v, toward)?.z).toBeCloseTo(
      toward === 1 ? 0.838 : 0.6,
      3,
    );
  });
  it.each([0, Math.PI, 0.35])(
    'richtet Füllpunkte bei %f rad an den Modellöffnungen aus',
    (angle) => {
      const { model } = g12Vehicle(r),
        pose = { x: 0, y: 0, angle },
        parts =
          r === 'preussen'
            ? placedG12Parts(angle)
            : regionalModel(r).placed(angle);
      const entries = [
        ...waterFillingAnchors(model, pose),
        ...coalFillingAnchors(model, pose),
        ...sandFillingAnchors(model, pose),
      ];
      expect(entries).toHaveLength(4);
      entries.forEach(({ part, position }, i) => {
        const a = assemblyAnchor(
          parts,
          'g12:' + part,
          ['water:center', 'coal:fill', 'sand:rear', 'sand:front'][i],
        )!;
        for (const k of ['x', 'y', 'z'] as const)
          expect(position[k]).toBeCloseTo(a[k], 6);
      });
    },
  );
});
it('keeps the boiler gap open and the narrow apron halfway along the front deck', () => {
  const parts = placedG12Parts();
  const deck = parts
    .find((w) => w.id === 'g12:frame')!
    .shapes.filter((q) => q.kind === 'box' && q.from.z === 1.98);
  expect(deck).toHaveLength(2);
  for (const q of deck) {
    if (q.kind !== 'box') throw Error('Umlauf fehlt');
    expect(q.from.y >= 0.73 || q.from.y + q.size.y <= -0.73).toBe(true);
  }
  const cover = parts
    .find((w) => w.id === 'g12:inside-cylinder')!
    .shapes.find((q) => q.kind === 'surface');
  if (cover?.kind !== 'surface') throw Error('Frontblech fehlt');
  for (const v of cover.points) expect(Math.abs(v.y)).toBeCloseTo(0.53);
  expect(Math.max(...cover.points.map((v) => v.x))).toBeCloseTo(7.98);
});

describe('XIII H · sä 3 T 21', () => {
  it.each([0, Math.PI, Math.PI / 4])(
    'extends the rear while keeping the axle chain at %f rad',
    (angle) => {
      const model = regionalModel('sachsen');
      const parts = model.placed(angle);
      const along = (id: string, key: string) => {
        const { x, y } = assemblyAnchor(parts, 'g12:' + id, key)!;
        return x * Math.cos(angle) + y * Math.sin(angle);
      };
      const front = along('engine', 'buffer:front:left');
      const rear = along('tender', 'buffer:rear:left');
      expect(front - rear).toBeCloseTo(g12.length + saxonTenderExtension);
      expect(front + rear).toBeCloseTo(0);
      expect(along('tender', 'wheel:tender:0:1') - rear).toBeCloseTo(
        1.6 + saxonTenderExtension,
      );
      expect(
        along('tender', 'wheel:tender:2:1') -
          along('tender', 'wheel:tender:0:1'),
      ).toBeCloseTo(3.9);
    },
  );
  it('keeps the water lid, fill point and rear number aligned in the tender view', () => {
    const model = regionalModel('sachsen');
    const parts = model.placed(0, 'tender');
    const lid = assemblyAnchor(parts, 'g12:water-lid', 'water')!;
    const fill = assemblyAnchor(parts, 'g12:tender', 'water:center')!;
    for (const axis of ['x', 'y', 'z'] as const)
      expect(lid[axis]).toBeCloseTo(fill[axis]);
    expect(model.shift(-8.61) + model.offset('tender')).toBeCloseTo(
      assemblyAnchor(parts, 'g12:tender', 'buffer:rear:left')!.x +
        g12.length / 2 -
        8.61,
    );
  });
});

it.each(regions)(
  'hält Puffer und bewegliche Teile bei getrennter Lok und Tender deckungsgleich (%s)',
  (r) => {
    const v = g12Vehicle(r),
      model = regionalModel(r);
    const pose = { rotation: 1.2, water: 1, sand: 1 };
    const whole = model.placed(0, 'model', pose);
    const units = vehicleParts(v.model, v.length);
    expect(units.map((p) => p.id)).toEqual(['engine', 'tender']);
    for (const { id, center } of units) {
      if (id === 'body') throw Error('Tender fehlt');
      const staticParts = model.placed(0, id);
      const moving = model.moving(0, pose, id);
      const end = id === 'engine' ? 'front' : 'rear';
      const buffer = assemblyAnchor(
        staticParts,
        'g12:' + id,
        'buffer:' + end + ':left',
      )!;
      expect(buffer.x + center).toBeCloseTo(
        ((id === 'engine' ? 1 : -1) * v.length) / 2,
        6,
      );
      expect(moving.map((p) => p.id).sort()).toEqual(
        staticParts
          .filter(isG12MovingPart)
          .map((p) => p.id)
          .sort(),
      );
      for (const p of moving) {
        const full = whole.find((w) => w.id === p.id)!;
        expect(p.position.x + center).toBeCloseTo(full.position.x, 6);
        expect(p.shapes).toEqual(full.shapes);
      }
      const lids = moving.filter((p) => p.id.includes('-lid'));
      expect(lids).toHaveLength(id === 'engine' ? 2 : 1);
      for (const lid of lids)
        expect(lid.shapes).not.toEqual(
          staticParts.find((p) => p.id === lid.id)!.shapes,
        );
    }
  },
);

describe.each(earlyModels)('%s', (r) => {
  it.each([1, -1] as const)(
    'besetzt die frühe Bauart in Richtung %i',
    (toward) => {
      const v = earlyVehicle(r);
      const ids = locomotivePersonnel(v, true, toward).map((p) => p.id);
      for (const role of ['driver', 'fireman'])
        expect(ids.some((id) => id.startsWith('personnel:' + role))).toBe(true);
      expect(shunterAnchor(v, toward)?.z).toBeCloseTo(
        toward === 1 ? 0.838 : 0.6,
        3,
      );
    },
  );
  it.each([0, Math.PI, 0.35])(
    'richtet Füllpunkte bei %f rad an den Modellöffnungen aus',
    (angle) => {
      const { model } = earlyVehicle(r),
        pose = { x: 0, y: 0, angle },
        parts = earlyParts(r)(angle);
      const names = [
        'water:center',
        'coal:fill',
        ...(r === 'g121-sachsen' ? ['sand:rear'] : []),
        'sand:front',
      ];
      const entries = [
        ...waterFillingAnchors(model, pose),
        ...coalFillingAnchors(model, pose),
        ...sandFillingAnchors(model, pose),
      ];
      expect(entries).toHaveLength(names.length);
      entries.forEach(({ part, position }, i) => {
        const a = assemblyAnchor(parts, 'g12:' + part, names[i])!;
        for (const k of ['x', 'y', 'z'] as const)
          expect(position[k]).toBeCloseTo(a[k], 6);
      });
    },
  );
  it('führt Rauch und bewegliche Teile an der geteilten Lok mit', () => {
    const v = earlyVehicle(r),
      points = steamPoints(v),
      placed = earlyParts(r);
    expect(points.chimney.x).toBeCloseTo(8.17);
    for (const { id, center } of vehicleParts(v.model, v.length)) {
      if (id === 'body') throw Error('Tender fehlt');
      const parts = placed(0, id);
      if (id === 'engine')
        expect(
          assemblyAnchor(parts, 'g12:engine', 'smoke:chimney')!.x,
        ).toBeCloseTo(points.chimney.x + points.shift);
      const end = id === 'engine' ? 'front' : 'rear';
      expect(
        assemblyAnchor(parts, 'g12:' + id, 'buffer:' + end + ':left')!.x +
          center,
      ).toBeCloseTo(((id === 'engine' ? 1 : -1) * v.length) / 2, 6);
      const motion = { rotation: 1.2, sand: 1, water: 1 };
      const moving = placed(0, id, motion, true).filter(isG12MovingPart);
      expect(moving.map((p) => p.id).sort()).toEqual(
        parts
          .filter(isG12MovingPart)
          .map((p) => p.id)
          .sort(),
      );
      const full = placed(0, 'model', motion);
      for (const w of moving)
        expect(w.position.x + center).toBeCloseTo(
          full.find((p) => p.id === w.id)!.position.x,
          6,
        );
    }
  });
});
