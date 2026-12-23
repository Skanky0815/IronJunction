import { g12 } from '../../src/shared/g12-geometry';
import { placedG12Parts } from '../../src/rendering/g12-model';
import { describe, expect, it } from 'vitest';
import { G10L } from '../../src/shared/g10l-geometry';
import { vehicleParts } from '../../src/shared/vehicle-parts';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  placedG10lParts,
  placedG10lMovingParts,
  isG10lMovingPart,
} from '../../src/rendering/g10l-model';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { levels } from '../../src/test-levels/levels/g10l';
import { p8Cab } from '../../src/rendering/p8-cab';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';

const model = 'Preußische G 10';
describe('Preußische G 10', () => {
  it('hält die Puffermaße und den Radaufstand aller acht Achsen', () => {
    const parts = placedG10lParts();
    const [engine, tender] = vehicleParts(model, G10L.length);
    expect(engine.center).toBeCloseTo(G10L.engineCenter);
    expect(tender.center).toBeCloseTo(G10L.tenderCenter);
    expect(
      assemblyAnchor(parts, 'g10l:engine', 'buffer:front:left')!.x,
    ).toBeCloseTo(9.456);
    expect(
      assemblyAnchor(parts, 'g10l:tender', 'buffer:rear:right')!.x,
    ).toBeCloseTo(-9.456);
    const rims = parts.filter((p) => p.id.endsWith(':rim'));
    expect(rims).toHaveLength(16);
    const xs = rims
      .filter((p) => p.parent === 'g10l:engine')
      .map((p) => p.position.x);
    expect(xs).toHaveLength(10);
    const centres = [...new Set(xs)].sort((a, b) => a - b);
    expect(centres).toHaveLength(5);
    expect(centres[0]).toBeCloseTo(0.02);
    expect(centres[4]).toBeCloseTo(6.18);
    centres
      .slice(1)
      .forEach((x, i) => expect(x - centres[i]).toBeCloseTo(1.54));
    for (const rim of rims) {
      const zs = assemblyFaces([rim]).flatMap((face) =>
        face.points.map((q) => q.z),
      );
      expect(Math.min(...zs)).toBeCloseTo(0, 2);
    }
  });
  it('ordnet Betriebsanker den beiden Baugruppen und äußeren Enden zu', () => {
    const parts = placedG10lParts();
    for (const [part, end, sign, count, ids] of [
      [
        'engine',
        'front',
        1,
        5,
        [
          'crew:driver',
          'crew:driver-rest',
          'crew:fireman',
          'drawbar:engine',
          'smoke:chimney',
          'steam:cylinder',
          'motion:drive-axle',
          'hatch:sand:front',
        ],
      ],
      [
        'tender',
        'rear',
        -1,
        3,
        [
          'tender:drawbar',
          'tail:tender:left',
          'tail:tender:right',
          'hatch:water',
        ],
      ],
    ] as const) {
      const anchor = (key: string) =>
        assemblyAnchor(parts, 'g10l:' + part, key)!;
      for (const key of ids) expect(anchor(key), key).toBeTruthy();
      expect(anchor('couplingTrigger:' + end).x).toBeCloseTo(
        (sign * G10L.length) / 2,
      );
      expect(anchor('coupling:' + end).z).toBeCloseTo(1.04);
      for (const side of [-1, 1]) {
        const suffix = end + (side < 0 ? ':left' : ':right');
        const lamp = anchor('lamp:' + suffix);
        expect(anchor('light:' + suffix).x).toBeCloseTo(lamp.x + sign * 0.11);
        for (let i = 0; i < count; i++)
          expect(anchor(`wheel:${part}:${i}:${side}`).z).toBe(0);
      }
    }
  });
  it('hält Treibstange und dritte Kurbel über eine Umdrehung verbunden', () => {
    for (let i = 0; i < 16; i++) {
      const parts = placedG10lMovingParts(
        0,
        { rotation: (i * Math.PI) / 8 },
        'engine',
      );
      for (const side of [-1, 1]) {
        const pin = assemblyAnchor(parts, 'g10l:cranks:' + side, 'pin:2')!;
        const valve = (id: string) =>
          assemblyAnchor(parts, 'g10l:valve:' + side, id)!;
        const upper = valve('upper'),
          lower = valve('lower'),
          eccentric = valve('eccentric');
        expect(upper.z + 0.054).toBeLessThan(1.535);
        expect(Math.hypot(upper.x - lower.x, upper.z - lower.z)).toBeCloseTo(
          0.78,
          6,
        );
        expect(
          Math.hypot(pin.x - eccentric.x, pin.z - eccentric.z),
        ).toBeCloseTo(0.76 * Math.hypot(0.33, 0.17), 6);
        const cross = assemblyAnchor(
          parts,
          'g10l:connecting-rod:' + side,
          'cross',
        )!;
        expect(
          Math.hypot(
            pin.x + G10L.engineCenter - G10L.axles[2],
            pin.z - G10L.radius,
          ),
        ).toBeCloseTo(0.33, 8);
        expect(Math.hypot(pin.x - cross.x, pin.z - cross.z)).toBeCloseTo(
          3.04,
          8,
        );
      }
    }
  });
  it('setzt beide Türen und Einstiege auf die erhöhte Tenderplattform', () => {
    const parts = placedG10lParts();
    for (const side of [-1, 1]) {
      const door = parts.find((p) => p.id === 'g10l:tender-door:' + side)!;
      const floor = Math.min(
        ...assemblyFaces([door]).flatMap((face) => face.points.map((q) => q.z)),
      );
      expect(floor).toBeCloseTo(G10L.deckZ);
      const entry = side < 0 ? 'crew:tender:left' : 'crew:tender:right';
      expect(assemblyAnchor(parts, 'g10l:tender', entry)!.z).toBeCloseTo(floor);
    }
  });
  it('hält den Führerstand auf Umlaufhöhe und lässt unter dem Rahmen Platz', () => {
    const parts = placedG10lParts();
    const points = (id: string) =>
      assemblyFaces(parts.filter((p) => p.id === 'g10l:' + id)).flatMap(
        (face) => face.points,
      );
    expect(Math.max(...points('cab-floor').map((q) => q.z))).toBeCloseTo(
      G10L.deckZ,
    );
    for (const job of ['driver', 'fireman'])
      expect(
        assemblyAnchor(parts, 'g10l:engine', 'crew:' + job)!.z,
      ).toBeCloseTo(G10L.deckZ);
    for (const id of ['cab-side:-1', 'cab-side:1', 'cab-front']) {
      expect(Math.min(...points(id).map((q) => q.z))).toBeCloseTo(G10L.deckZ);
    }
    const frame = points('frame');
    expect(
      Math.min(...frame.filter((q) => q.x < -0.8).map((q) => q.z)),
    ).toBeCloseTo(1.06);
    expect(
      Math.min(...frame.filter((q) => q.z < 1.06).map((q) => q.x)),
    ).toBeCloseTo(-0.74);
  });
  it('verlängert die Seitenwände bei unveränderten Fenstermaßen', () => {
    const parts = placedG10lParts();
    const original = p8Cab();
    for (const side of [-1, 1]) {
      const suffix = ':cab-side:' + side;
      const before = original.find((p) => p.id.endsWith(suffix))!.shapes;
      const after = parts.find((p) => p.id.endsWith(suffix))!.shapes;
      const panes = (shapes: typeof before) =>
        shapes.flatMap((s) =>
          s.kind === 'box' && s.alpha !== undefined
            ? [[s.size.x.toFixed(6), s.size.z.toFixed(6)]]
            : [],
        );
      expect(panes(after)).toHaveLength(1);
      expect(panes(after)).toEqual(panes(before));
      const wall = after[0],
        base = before[0];
      if (wall.kind !== 'box' || base.kind !== 'box')
        throw new Error('Seitenwand fehlt');
      expect(wall.size.x - base.size.x).toBeCloseTo(G10L.cabExtension);
    }
  });
  it('verteilt vier erhabene Ringe gleichmäßig über den grünen Kessel', () => {
    const parts = placedG10lParts();
    const shell = parts.find((p) => p.id === 'g10l:boiler')!.shapes[0];
    const rings = parts.find((p) => p.id === 'g10l:boiler-bands')!.shapes;
    if (shell.kind !== 'tube') throw new Error('Kesselmantel fehlt');
    expect(rings).toHaveLength(4);
    const pitch = (shell.to.x - shell.from.x) / 5;
    rings.forEach((ring, i) => {
      if (ring.kind !== 'tube') throw new Error('Kesselring fehlt');
      expect(ring.radius).toBeGreaterThan(shell.radius);
      expect((ring.from.x + ring.to.x) / 2).toBeCloseTo(
        shell.from.x + (i + 1) * pitch,
        6,
      );
    });
  });
  for (const variant of ['model', 'engine', 'tender', 'chassis'] as const) {
    it('animiert genau die beweglichen Teile von ' + variant, () => {
      const still = placedG10lParts(0, variant).filter(isG10lMovingPart);
      const moving = placedG10lMovingParts(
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
});
describe('G 10 und G 12', () => {
  it.each(levels())(
    'richtet Füllstellen an beiden Fahrzeugteilen aus – $id',
    (level) => {
      const state = level.build();
      const isG12 = level.id.startsWith('g12');
      const family = isG12 ? 'g12' : 'g10l';
      const placed = isG12 ? placedG12Parts : placedG10lParts;
      const length = isG12 ? g12.length : G10L.length;
      const loco = state.vehicles[isG12 ? 'g12-5593' : 'g10l-5401'];
      expect(vehicleKind(loco)).toBe(family);
      expect(loco.length).toBeCloseTo(length);
      const [engine, tender] = vehiclePartPoses(state, loco.id);
      expect(Math.abs(engine.angle - tender.angle)).toBeCloseTo(
        level.id.includes('kurve') ? length / 254 : 0,
        2,
      );
      for (const [pose, anchor, fill, index] of [
        [engine, 'sand:front', sandFillingAnchors, isG12 ? 1 : 0],
        ...(isG12
          ? [[engine, 'sand:rear', sandFillingAnchors, 0] as const]
          : []),
        [tender, 'water:center', waterFillingAnchors, 0],
        [tender, 'coal:fill', coalFillingAnchors, 0],
      ] as const) {
        const part = pose.partId === 'engine' ? 'engine' : 'tender';
        const local = assemblyAnchor(
          placed(pose.angle, part),
          family + ':' + part,
          anchor,
        )!;
        const actual = fill(loco.model, engine, { engine, tender })[index]
          .position;
        expect(actual.x).toBeCloseTo(pose.x + local.x, 6);
        expect(actual.y).toBeCloseTo(pose.y + local.y, 6);
      }
    },
  );
});
