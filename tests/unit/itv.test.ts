import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { ITV } from '../../src/shared/itv-geometry';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { itvLevels } from '../../src/test-levels/levels/itv';
import { CAB_GLASS_ALPHA } from '../../src/rendering/p8-cab-front';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { expect, it } from 'vitest';
import { placedItv, itvLabels } from '../../src/rendering/itv-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

it('keeps the normal gauge Meyer wheelsets and buffer faces at scale', () => {
  for (const yaw of [0, Math.PI]) {
    const parts = placedItv(yaw);
    const axles = parts
      .filter((q) => q.id.endsWith(':1:rim'))
      .map((q) => q.position.x)
      .sort((a, b) => a - b);
    expect(axles).toHaveLength(4);
    [-3.85, -1.85, 1.85, 3.85].forEach((x, i) =>
      expect(axles[i]).toBeCloseTo(x),
    );
    const end = (s: number) =>
      assemblyAnchor(parts, 'itv', 'buffer:' + s + ':1')!;
    expect(Math.abs(end(1).x - end(-1).x)).toBeCloseTo(11.62);
    expect(end(1).z).toBeCloseTo(1.04);
  }
});

it('turns the two drives independently under the rigid body', () => {
  const bend = Math.asin(2.85 / 85);
  for (const phase of [-1, 0, 1]) {
    const parts = placedItv(0, phase, 'model', bend);
    const at = (id: string) => parts.find((q) => q.id === 'itv:' + id)!;
    expect(at('boiler').angle).toBe(0);
    for (const [name, angle] of [
      ['hd', Math.PI + bend],
      ['nd', -bend],
    ] as const) {
      const rods = at(name + ':rods:1');
      expect(rods.angle).toBeCloseTo(angle);
      expect(at(name + ':cylinder:1').angle).toBeCloseTo(angle);
      const rod = rods.shapes[1];
      if (rod.kind !== 'tube') throw Error('Treibstange fehlt');
      expect(
        Math.hypot(rod.to.x - rod.from.x, rod.to.z - rod.from.z),
      ).toBeCloseTo(2.06);
    }
  }
});

it('keeps the sloped bunker visible in both side elevations', () => {
  for (const yaw of [0, Math.PI]) {
    const faces = assemblyFaces(
      placedItv(yaw).filter((q) => q.id === 'itv:bunker'),
    );
    const side = faces.find(
      (f) =>
        f.material === 'locomotivePaint' &&
        f.normal.y > 0.99 &&
        f.points.every((p) => p.y > 1.35) &&
        f.points.some((p) => p.z < 1.73) &&
        f.points.some((p) => p.z > 2.7),
    );
    expect(side).toBeDefined();
    const reach = (upper: boolean) =>
      Math.max(
        ...side!.points
          .filter((p) => p.z > 2.5 === upper)
          .map((p) => Math.abs(p.x)),
      );
    expect(reach(true) - reach(false)).toBeCloseTo(0.39);
  }
});

it('carries buffers, lamps and coupling points on each swinging engine frame', () => {
  for (const bend of [-0.034, 0, 0.034]) {
    const parts = placedItv(0, 0, 'model', bend);
    for (const s of [-1, 1]) {
      const beam = parts.find((q) => q.id === 'itv:beam:' + s)!;
      const frame = parts.find((q) => q.id === (s > 0 ? 'itv:hd' : 'itv:nd'))!;
      expect(beam.parent).toBe(frame.id);
      expect(beam.angle).toBeCloseTo(frame.angle);
      const at = (id: string) => assemblyAnchor(parts, 'itv', id)!;
      const trigger = at('couplingTrigger:' + s);
      expect(trigger.y).toBeCloseTo((5.81 - 2.85) * Math.sin(bend));
      for (const k of [-1, 1]) {
        const buffer = at('buffer:' + s + ':' + k);
        expect(buffer.x - trigger.x).toBeCloseTo(
          -s * k * 0.875 * Math.sin(bend),
        );
        expect(buffer.y - trigger.y).toBeCloseTo(k * 0.875 * Math.cos(bend));
        const lamp = at('lamp:' + s + ':' + k);
        expect(lamp.y - beam.position.y).toBeCloseTo(
          k * 0.95 * Math.cos(bend) - 0.18 * Math.sin(bend),
        );
      }
    }
  }
});

it('uses the vehicle serial for the tank plate', () => {
  expect(itvLabels()[0][0]).toBe('1394');
  expect(itvLabels('I TV · 1395')[0][0]).toBe('1395');
  expect(itvLabels('1400')[0][0]).toBe('1400');
});

it('raises the bunker cover around its fixed cab-side hinge', () => {
  const cover = (coal: number) => {
    const parts = placedItv(0, 0, 'model', 0, { coal });
    const lid = parts.find((q) => q.id === 'itv:hatch:coal')!;
    expect(lid.position).toEqual(assemblyAnchor(parts, 'itv', 'hatch:coal'));
    return Math.max(
      ...assemblyFaces([lid]).flatMap((f) => f.points.map((q) => q.z)),
    );
  };
  expect(cover(1) - cover(0)).toBeGreaterThan(0.9);
});

it('matches filling positions and keeps the smoke door on its hinge', () => {
  for (const angle of [0, Math.PI, 0.65]) {
    const pose = { x: 0, y: 0, angle },
      parts = placedItv(angle, 0, 'model', 0, { door: 1 });
    const at = (key: string) => assemblyAnchor(parts, 'itv', key);
    expect(assemblyAnchor(parts, 'itv:smokebox-door', 'hinge')!.x).toBeCloseTo(
      at('smokebox:hinge')!.x,
    );
    expect(assemblyAnchor(parts, 'itv:smokebox-door', 'hinge')!.y).toBeCloseTo(
      at('smokebox:hinge')!.y,
    );
    expect(coalFillingAnchors(ITV.model, pose)[0].position).toEqual(at('coal'));
    expect(sandFillingAnchors(ITV.model, pose)[0].position).toEqual(at('sand'));
    expect(waterFillingAnchors(ITV.model, pose).map((q) => q.position)).toEqual(
      [at('water:-1'), at('water:1')],
    );
  }
});

it('keeps six transparent panes and both shunter positions outside the cab', () => {
  const parts = placedItv();
  const panes = parts
    .filter((p) => p.id.startsWith('itv:cab'))
    .flatMap((p) => p.shapes)
    .filter((s) => s.alpha === CAB_GLASS_ALPHA);
  expect(panes).toHaveLength(6);
  const v = itvLevels()[0].build().vehicles['itv-1'];
  for (const side of [-1, 1] as const) {
    const step = shunterAnchor(v, side)!;
    expect(step).toEqual(assemblyAnchor(parts, 'itv', 'shunter:' + side));
    expect(side * step.y).toBeGreaterThan(1.55);
    const ladder = parts.find((p) => p.id === 'itv:cab:' + side)!;
    expect(
      ladder.shapes.some(
        (s) =>
          s.kind === 'box' &&
          Math.abs(s.from.z + s.size.z - step.z) < 1e-6 &&
          s.from.x < step.x &&
          s.from.x + s.size.x > step.x,
      ),
    ).toBe(true);
  }
});
