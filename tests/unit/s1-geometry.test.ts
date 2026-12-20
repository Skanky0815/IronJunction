import { describe, expect, it } from 'vitest';
import { S1 } from '../../src/shared/s1-geometry';
import { vehicleParts } from '../../src/shared/vehicle-parts';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { initialP8Motion } from '../../src/rendering/p8-game-motion';
import { s1GamePose } from '../../src/rendering/world-view-g3';
import {
  assemblyAnchor,
  transform,
} from '../../src/rendering/modular/assembly';
import { modelArrays } from '../../src/rendering/gpu/gpu-faces';
import { posedFaces } from '../../src/rendering/gpu/gpu-pose';
import { restPose } from '../../src/rendering/modular/shape-pose';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  placedS1Parts,
  placedS1MovingParts,
  isS1MovingPart,
} from '../../src/rendering/s1-model';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { levels } from '../../src/test-levels/levels/e2e-s1';

import { LOCO_PAINT } from '../../src/rendering/loco-paint';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';

const model = 'Preußische S 1';
describe('Preußische S 1', () => {
  it('hält die Puffermaße und den Radaufstand aller sechs Achsen', () => {
    const parts = placedS1Parts();
    const [engine, tender] = vehicleParts(model, S1.length);
    expect(engine.center).toBeCloseTo(S1.engineCenter);
    expect(tender.center).toBeCloseTo(S1.tenderCenter);
    expect(
      assemblyAnchor(parts, 's1:engine', 'buffer:front:left')!.x,
    ).toBeCloseTo(7.446);
    expect(
      assemblyAnchor(parts, 's1:tender', 'buffer:rear:right')!.x,
    ).toBeCloseTo(-7.446);
    const rims = parts.filter((p) => p.id.endsWith(':rim'));
    expect(rims).toHaveLength(12);
    const xs = rims
      .filter((p) => p.parent === 's1:engine')
      .map((p) => p.position.x);
    expect([...new Set(xs)]).toEqual([...S1.drivers, S1.leading]);
    expect(parts.filter((p) => p.id.endsWith(':counterweight'))).toHaveLength(
      4,
    );
    for (const rim of rims) {
      const zs = assemblyFaces([rim]).flatMap((face) =>
        face.points.map((q) => q.z),
      );
      expect(Math.min(...zs)).toBeCloseTo(0, 2);
    }
  });
  it('übernimmt die Maßkette von der vorderen Pufferfläche bis zum Tender', () => {
    const [coupled, drive] = S1.drivers;
    const [rear, middle, first] = S1.tenderAxles;
    const sequence = [
      S1.half,
      S1.front,
      S1.leading,
      drive,
      coupled,
      S1.joint,
      S1.tenderFront,
      first,
      middle,
      rear,
      S1.rear,
      -S1.half,
    ];
    const distances = sequence
      .slice(1)
      .map((x, i) => Math.round(1000 * (sequence[i] - x)));
    expect(distances).toEqual([
      650, 1842, 2000, 2500, 1550, 100, 1210, 1650, 1650, 1090, 650,
    ]);
    expect(
      [S1.radius, S1.leadingRadius, S1.tenderRadius].map((r) => 2000 * r),
    ).toEqual([1960, 1130, 980]);
  });
  it('lässt die hinteren Fenster auf beiden Seiten offen', () => {
    const walls = placedS1Parts().filter((p) =>
      p.id.startsWith('s1:cab-side:'),
    );
    expect(walls).toHaveLength(2);
    for (const wall of walls) {
      const windows = wall.shapes.filter(
        (shape) => shape.kind === 'box' && shape.alpha !== undefined,
      );
      expect(windows).toHaveLength(1);
      expect(
        wall.shapes.some((shape) => shape.color === LOCO_PAINT.black),
      ).toBe(false);
    }
  });
  it('führt das Tankdeck ab dem Knick waagerecht bis zur roten Heckleiter', () => {
    const parts = placedS1Parts();
    const tank = parts.find((p) => p.id === 's1:tender-tank')!;
    const deck = assemblyFaces([tank]).find(
      (f) =>
        f.points.every((p) => Math.abs(p.z - S1.tankTop) < 1e-6) &&
        f.points.some((p) => Math.abs(p.x + 6.59) < 1e-6) &&
        f.points.some((p) => Math.abs(p.x + 4.8) < 1e-6),
    );
    expect(deck).toBeDefined();
    expect(S1.water.z).toBeGreaterThan(S1.tankTop);
    const ladder = parts.find((p) => p.id === 's1:tender-ladder')!;
    expect(ladder.shapes.every((shape) => shape.color === LOCO_PAINT.red)).toBe(
      true,
    );
    const doors = parts.filter((p) => p.id.startsWith('s1:tender-door:'));
    expect(doors).toHaveLength(2);
    expect(doors.every((p) => p.parent === 's1:tender')).toBe(true);
  });
  it('lackiert die Pumpe samt Ringen und Anschlüssen vollständig schwarz', () => {
    const pump = placedS1Parts().find((part) => part.id === 's1:pump')!;
    expect(pump.shapes.length).toBeGreaterThan(0);
    expect(pump.shapes.every((shape) => shape.color === LOCO_PAINT.black)).toBe(
      true,
    );
  });
  it('baut den Sanddom eckig und lackiert Kasten und Klappdeckel grün', () => {
    const parts = placedS1Parts();
    const body = parts.find((p) => p.id === 's1:sand-box')!;
    const lid = parts.find((p) => p.id === 's1:sand-lid')!;
    expect(body.shapes.every((shape) => shape.kind === 'box')).toBe(true);
    expect(lid.shapes[0].kind).toBe('box');
    expect(
      [...body.shapes, ...lid.shapes].every(
        (shape) => shape.color === LOCO_PAINT.green,
      ),
    ).toBe(true);
  });
  it('öffnet den grünen ovalen Wasserdeckel um das hintere Scharnier', () => {
    const lid = placedS1Parts().find((p) => p.id === 's1:water-lid')!;
    expect(lid.shapes.every((shape) => shape.color === LOCO_PAINT.green)).toBe(
      true,
    );
    const points = assemblyFaces([lid]).flatMap((face) => face.points);
    const span = (axis: 'x' | 'y') =>
      Math.max(...points.map((p) => p[axis])) -
      Math.min(...points.map((p) => p[axis]));
    expect(span('y')).toBeGreaterThan(2 * span('x'));
    const open = placedS1MovingParts(
      0,
      { rotation: 0, water: 1 },
      'model',
    ).find((p) => p.id === lid.id)!;
    const raised = assemblyFaces([open]).flatMap((face) => face.points);
    expect(Math.max(...raised.map((p) => p.z))).toBeGreaterThan(
      S1.water.z + 0.4,
    );
  });
  for (const variant of ['model', 'engine', 'tender', 'chassis'] as const) {
    it('animiert genau die beweglichen Teile von ' + variant, () => {
      const still = placedS1Parts(0, variant).filter(isS1MovingPart);
      const moving = placedS1MovingParts(
        0,
        { rotation: 1, water: 1, sand: 1 },
        variant,
      );
      expect(moving.map((p) => p.id)).toEqual(still.map((p) => p.id));
      for (const p of moving.filter((p) => p.id.endsWith('-lid'))) {
        expect(p.shapes).not.toEqual(still.find((q) => q.id === p.id)!.shapes);
      }
    });
  }
  it('führt Kurbelzapfen und Kreuzköpfe bei konstanten Stangenlängen', () => {
    for (const rotation of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const parts = placedS1Parts(0, 'chassis', { rotation });
      const anchor = (key: string) => assemblyAnchor(parts, 's1:engine', key)!;
      expect(anchor('axle:engine:2').z).toBeCloseTo(S1.leadingRadius);
      expect(
        assemblyAnchor(parts, 's1:tender', 'axle:tender:2')!.z,
      ).toBeCloseTo(S1.tenderRadius);
      for (const s of [-1, 1]) {
        const rear = anchor('motion:crank:rear:' + s);
        const pin = anchor('motion:crank:front:' + s);
        const shoe = anchor('motion:crosshead:' + s);
        expect(pin.x - rear.x).toBeCloseTo(2.5);
        expect(pin.z).toBeCloseTo(rear.z);
        expect(
          Math.hypot(pin.x - S1.drivers[1], pin.z - S1.radius),
        ).toBeCloseTo(S1.stroke / 2);
        expect(shoe.z).toBeCloseTo(S1.radius);
        expect(Math.hypot(pin.x - shoe.x, pin.z - shoe.z)).toBeCloseTo(1.7);
      }
    }
  });
  it('dreht Rauchkammer- und Tendertüren um ihre festen Scharniere', () => {
    const rest = placedS1Parts();
    const parts = placedS1Parts(0.83, 'model', {
      rotation: 0,
      door: 1,
      tenderDoors: 1,
    });
    for (const [unit, id, name] of [
      ['engine', 'smokebox-door', 'smokebox:hinge'],
      ['tender', 'tender-door:-1', 'door:tender:hinge:left'],
      ['tender', 'tender-door:1', 'door:tender:hinge:right'],
    ]) {
      const closed = rest.find((p) => p.id === 's1:' + id)!;
      const opened = parts.find((p) => p.id === closed.id)!;
      const hinge = assemblyAnchor(rest, 's1:' + unit, name)!;
      const local = {
        x: hinge.x - closed.position.x,
        y: hinge.y - closed.position.y,
        z: hinge.z - closed.position.z,
      };
      const actual = transform(local, opened.position, opened.angle);
      const expected = assemblyAnchor(parts, 's1:' + unit, name)!;
      expect(Math.abs(opened.angle - 0.83)).toBeGreaterThan(1.5);
      expect(actual.x).toBeCloseTo(expected.x, 6);
      expect(actual.y).toBeCloseTo(expected.y, 6);
    }
  });
  it('öffnet bei der Besandung nur den Sanddeckel und stellt das Reinigungsgestell an die Lok', () => {
    const state = levels()[0].build();
    const loco = state.vehicles['s1-501'];
    const m = initialP8Motion(loco);
    const train = state.consists.find((c) => c.vehicleIds[0] === loco.id)!;
    train.service = { kind: 'sand', remaining: 15 };
    expect(s1GamePose(state, loco.id, 'engine', m).sand).toBe(1);
    expect(s1GamePose(state, loco.id, 'tender', m).sand).toBeUndefined();
    train.service.remaining = 0;
    expect(s1GamePose(state, loco.id, 'engine', m).sand).toBe(0);
    const timing = { elapsed: 5, remaining: 6 };
    const parts = placedS1MovingParts(0, { rotation: 0, timing }, 'engine');
    expect(parts.some((p) => p.id === 'stage')).toBe(true);
    expect(parts.find((p) => p.id === 'chamber')!.position.z).toBeCloseTo(2);
  });
  it.each(levels())(
    'richtet Füllstellen an beiden Fahrzeugteilen aus – $id',
    (level) => {
      const state = level.build();
      const loco = state.vehicles['s1-501'];
      expect(vehicleKind(loco)).toBe('s1');
      expect(loco.length).toBeCloseTo(S1.length);
      const [engine, tender] = vehiclePartPoses(state, loco.id);
      expect(Math.abs(engine.angle - tender.angle)).toBeCloseTo(
        level.id.includes('kurve') ? S1.length / 254 : 0,
        2,
      );
      for (const [pose, anchor, fill] of [
        [engine, 'sand:front', sandFillingAnchors],
        [tender, 'water:center', waterFillingAnchors],
        [tender, 'coal:fill', coalFillingAnchors],
      ] as const) {
        const part = pose.partId === 'engine' ? 'engine' : 'tender';
        const local = assemblyAnchor(
          placedS1Parts(pose.angle, part),
          's1:' + part,
          anchor,
        )!;
        const actual = fill(model, engine, { engine, tender })[0].position;
        expect(actual.x).toBeCloseTo(pose.x + local.x, 6);
        expect(actual.y).toBeCloseTo(pose.y + local.y, 6);
      }
    },
  );
});

describe('Lackierung der beweglichen S 1-Bauteile', () => {
  it.each([0, 1])(
    'behält den Lack auch mit Eisentextur bei Öffnung %s',
    (open) => {
      const parts = placedS1MovingParts(
        0,
        {
          rotation: 0.7,
          water: open,
          sand: open,
          door: open,
          tenderDoors: open,
        },
        'model',
      );
      for (const [suffix, color] of [
        [':spokes', LOCO_PAINT.red],
        [':counterweight', LOCO_PAINT.red],
        [':water-lid', LOCO_PAINT.green],
        [':sand-lid', LOCO_PAINT.green],
        [':tender-door:1', LOCO_PAINT.green],
        [':tender-door:-1', LOCO_PAINT.green],
        [':smokebox-door', LOCO_PAINT.black],
      ] as const) {
        const part = parts.find((p) => p.id.endsWith(suffix))!;
        const face = posedFaces(restPose([part])).find(
          (f) => f.material === 'locomotivePaint' && f.color === color,
        )!;
        const packed = modelArrays([face], ['locomotivePaint']);
        const rgb = [16, 8, 0].map((shift) => (color >> shift) & 255);
        expect([...packed.color.slice(0, 3)]).toEqual(rgb);
        expect([...packed.overlay.slice(0, 4)]).toEqual([...rgb, 227]);
      }
    },
  );
});
