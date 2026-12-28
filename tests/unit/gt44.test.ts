import { describe, expect, it } from 'vitest';
import { gt44Anchors } from '../../src/rendering/gt44-gear';
import { placedGt44, gt44Labels } from '../../src/rendering/gt44-model';
import { malletPose } from '../../src/rendering/gt44-track';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { tick } from '../../src/simulation/engine';
import { gt44DriveLevel, gt44Level } from '../../src/test-levels/levels/gt44';

describe('Bayerische Gt 2×4/4', () => {
  it('hält beide Vierergruppen, Radaufstand und Puffermaß ein', () => {
    const a = gt44Anchors();
    expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(17.5);
    const xs = [-6.1, -4.6, -3.1, -1.6, 1.6, 3.1, 4.6, 6.1];
    xs.forEach((x, i) => {
      expect(a['axle:' + i].x).toBeCloseTo(x);
      expect(a['axle:' + i].z).toBeCloseTo(0.608);
      expect(a['wheel:' + i + ':1'].z).toBe(0);
    });
  });
  it.each([-1, 1])(
    'schwenkt nur das Vordertriebwerk um den gemeinsamen Zapfen (%i)',
    (sign) => {
      const angle = (sign * Math.PI) / 3,
        bend = (sign * 7.7) / 180;
      const parts = placedGt44(angle, 0, 'model', bend);
      const at = (name: string) => parts.find((q) => q.id === 'gt44:' + name)!;
      expect(at('rear:beam').angle).toBeCloseTo(angle);
      expect(at('boiler').angle).toBeCloseTo(angle);
      expect(at('front:beam').angle).toBeCloseTo(angle + bend);
      for (const end of [-1, 1]) {
        const beam = at(end > 0 ? 'front:beam' : 'rear:beam');
        const buffer = transform(
          point(end * 0.65, 0.875, 1.04),
          beam.position,
          beam.angle,
        );
        const anchor = assemblyAnchor(parts, 'gt44', 'buffer:' + end + ':1')!;
        expect(buffer.x).toBeCloseTo(anchor.x);
        expect(buffer.y).toBeCloseTo(anchor.y);
      }
    },
  );
  it('hält bei voller Umdrehung die Kuppelstangen beider Gruppen starr', () => {
    for (let i = 0; i < 32; i++) {
      const a = gt44Anchors((i * Math.PI) / 16, 0.04);
      for (const first of [0, 4])
        for (const side of [-1, 1]) {
          const pin = (j: number) => a['pin:' + (first + j) + ':' + side];
          expect(
            Math.hypot(pin(3).x - pin(0).x, pin(3).y - pin(0).y),
          ).toBeCloseTo(4.5);
          expect(pin(3).z).toBeCloseTo(pin(0).z);
        }
    }
  });
  it('folgt im Kartenbogen dem Radius und kehrt beim Wenden den Ausschlag um', () => {
    const state = gt44Level.build(),
      v = state.vehicles['gt44-5751'];
    const joint = malletPose(state, v).joint;
    expect(Math.abs(joint)).toBeCloseTo(7.7 / 180, 3);
    expect(malletPose(state, { ...v, facing: -1 }).joint).toBeCloseTo(
      -joint,
      4,
    );
  });
});

it('hält den Zugang zwischen Wasserkasten und Führerhaus frei und trägt zwei getrennte Bunkerdeckel', () => {
  const parts = placedGt44();
  const shape = (key: string) =>
    parts
      .find((q) => q.id === 'gt44:' + key)!
      .shapes.find((q) => q.kind === 'box')!;
  const cab = shape('cab:side:1');
  const tank = shape('tank:1');
  const top = (key: string) => {
    const q = parts.find((part) => part.id === 'gt44:' + key)!.shapes[0];
    if (q.kind !== 'surface') throw Error('Fehlende Oberseite');
    return q.points;
  };
  const [rear, front] = top('bunker');
  expect(front.x).toBeCloseTo(cab.from.x);
  expect(front.z - rear.z).toBeCloseTo(0.14);
  expect(cab.size.x).toBeCloseTo(2.9);
  expect(tank.from.x - cab.from.x - cab.size.x).toBeCloseTo(1.58);
  expect(tank.size.x).toBeCloseTo(4.66);
  const anchors = gt44Anchors();
  const coal = anchors.coal;
  for (const side of [-1, 1]) {
    const [a, , b] = top('coal-lid:' + side);
    const anchor = anchors['coal:' + side];
    expect((a.x + b.x) / 2).toBeCloseTo(anchor.x);
    expect((a.y + b.y) / 2).toBeCloseTo(anchor.y);
    expect((a.z + b.z) / 2).toBeCloseTo(anchor.z);
    expect((b.z - a.z) / (b.x - a.x)).toBeCloseTo(
      (front.z - rear.z) / (front.x - rear.x),
    );
    expect(anchor.y * side).toBeGreaterThan((b.y - a.y) / 2);
  }
  expect(coal.x).toBeGreaterThan(rear.x);
  expect(coal.x).toBeLessThan(cab.from.x);
  const rail = parts.find((q) => q.id === 'gt44:coal-rail')!;
  expect(
    rail.shapes.every(
      (q) => q.kind === 'tube' && q.to.z > coal.z && q.to.x < coal.x,
    ),
  ).toBe(true);
});

it('trägt je zwei hochovale Scheiben an beiden Stirnwänden', () => {
  const ends = placedGt44().filter((q) => q.id.startsWith('gt44:cab:end:'));
  expect(ends).toHaveLength(2);
  for (const end of ends) {
    const panes = end.shapes.filter((q) => q.material === 'windowGlass');
    expect(panes).toHaveLength(2);
    for (const pane of panes) {
      if (pane.kind !== 'surface') throw Error('Stirnfenster ohne Glaskontur');
      expect(pane.points.length).toBeGreaterThan(8);
      const ys = pane.points.map((q) => q.y),
        zs = pane.points.map((q) => q.z);
      expect(Math.max(...zs) - Math.min(...zs)).toBeGreaterThan(
        Math.max(...ys) - Math.min(...ys),
      );
    }
  }
});

it('zieht den Umlauf am Ende der Wasserkästen symmetrisch ein', () => {
  const parts = placedGt44();
  const boxes = (id: string) =>
    parts
      .find((q) => q.id === 'gt44:' + id)!
      .shapes.filter((q) => q.kind === 'box');
  const [wide, ...boards] = boxes('deck');
  const tank = boxes('tank:1');
  expect(boards).toHaveLength(2);
  const mid = tank[0].from.z + tank[0].size.z / 2;
  for (const board of boards) {
    expect(board.from.x).toBeCloseTo(
      Math.max(...tank.map((q) => q.from.x + q.size.x)),
    );
    expect(wide.from.x + wide.size.x).toBeCloseTo(board.from.x);
    expect(board.from.z + board.size.z).toBeCloseTo(mid);
    const inner = Math.min(
      Math.abs(board.from.y),
      Math.abs(board.from.y + board.size.y),
    );
    expect(Math.hypot(inner, 2.77 - mid)).toBeLessThan(0.927);
    expect(inner + board.size.y).toBeLessThan(wide.size.y / 2);
  }
  expect(boards[0].from.y + boards[0].size.y).toBeCloseTo(-boards[1].from.y);
});
it('hält die gewölbte Tür am Kessel und die Niederdruckzylinder am Vordertriebwerk', () => {
  const parts = placedGt44(0, 0, 'model', 0.04);
  const door = parts.find((q) => q.id === 'gt44:smokebox-door')!;
  expect(door.angle).toBe(0);
  const skin = door.shapes.flatMap((q) =>
    q.kind === 'surface' ? q.points : [],
  );
  const centre = skin.find((q) => Math.hypot(q.y, q.z - 2.77) < 0.2)!;
  const rim = skin.find((q) => Math.hypot(q.y, q.z - 2.77) > 0.78)!;
  expect(centre.x - rim.x).toBeGreaterThan(0.14);
  for (const side of [-1, 1]) {
    const cylinder = parts.find((q) => q.id === 'gt44:front:cylinder:' + side)!;
    expect(cylinder.angle).toBeCloseTo(0.04);
    expect(
      cylinder.shapes.some(
        (q) => q.kind === 'surface' && q.material === 'locomotivePaint',
      ),
    ).toBe(true);
  }
});

it.each([1, -1] as const)(
  'durchfährt den Bogen mit beiden Rahmen und hält auf der Geraden (%i)',
  (facing) => {
    const state = gt44DriveLevel(facing).build();
    const loco = state.vehicles['gt44-5751'];
    const bend = () => malletPose(state, loco).joint;
    expect(bend()).toBeCloseTo(0);
    state.paused = false;
    let maximum = 0;
    for (let i = 0; i < 1200 && state.consists[0].target !== null; i++) {
      tick(state);
      maximum = Math.max(maximum, Math.abs(bend()));
    }
    expect(maximum).toBeCloseTo(7.7 / 180, 3);
    expect(state.consists[0].head).toBeCloseTo(143);
    expect(state.consists[0].speed).toBe(0);
    expect(bend()).toBeCloseTo(0);
  },
);

it.each([-7.7 / 180, 7.7 / 180])(
  'trägt den Kesselfuß auf dem beweglichen Querträger (%f)',
  (bend) => {
    const parts = placedGt44(0, 0, 'model', bend);
    const at = (name: string) => parts.find((q) => q.id === 'gt44:' + name)!;
    const boxes = (name: string) =>
      at(name).shapes.filter((q) => q.kind === 'box');
    const foot = boxes('boiler').find((q) => q.from.z === 1.53)!;
    const slide = boxes('front:cross-members').find((q) => q.from.z === 1.484)!;
    expect(slide.from.z + slide.size.z).toBeCloseTo(foot.from.z);
    for (const x of [foot.from.x, foot.from.x + foot.size.x])
      for (const y of [foot.from.y, foot.from.y + foot.size.y]) {
        const q = transform(
          point(x, y),
          point(),
          -at('front:cross-members').angle,
        );
        for (const axis of ['x', 'y'] as const) {
          expect(q[axis]).toBeGreaterThan(slide.from[axis]);
          expect(q[axis]).toBeLessThan(slide.from[axis] + slide.size[axis]);
        }
      }
    for (const side of [-1, 1]) {
      for (const end of ['front', 'rear']) {
        const cylinder = at(end + ':cylinder:' + side);
        expect(cylinder.angle).toBeCloseTo(end === 'front' ? bend : 0);
        expect(at(end + ':frame:' + side).angle).toBeCloseTo(cylinder.angle);
        expect(
          cylinder.shapes.some(
            (q) => q.kind === 'surface' && q.material === 'locomotivePaint',
          ),
        ).toBe(true);
        expect(
          cylinder.shapes.some(
            (q) =>
              q.kind === 'tube' &&
              q.from.z === 0.608 &&
              q.to.x - q.from.x > 0.4 &&
              q.radius < 0.05,
          ),
        ).toBe(true);
      }
    }
  },
);

it('zeigt die vergebene Betriebsnummer und öffnet die Deckel und die Rauchkammertür', () => {
  expect(gt44Labels('Gt 2×4/4 · 7103')[0][0]).toBe('7103');
  const closed = placedGt44();
  const open = placedGt44(0, 0, 'model', 0, {
    coal: 1,
    water: 1,
    sand: 1,
    door: 1,
  });
  for (const key of [
    'coal-lid:1',
    'coal-lid:-1',
    'hatch:water:1',
    'hatch:water:-1',
    'hatch:sand',
  ]) {
    const top = (parts: typeof closed) =>
      Math.max(
        ...parts
          .find((q) => q.id === 'gt44:' + key)!
          .shapes.flatMap((q) =>
            q.kind === 'surface'
              ? q.points.map((p) => p.z)
              : q.kind === 'tube'
                ? [q.from.z, q.to.z]
                : [],
          ),
      );
    expect(top(open)).toBeGreaterThan(top(closed));
  }
  expect(open.find((q) => q.id === 'gt44:smokebox-door')!.angle).toBeCloseTo(
    1.43,
  );
});
