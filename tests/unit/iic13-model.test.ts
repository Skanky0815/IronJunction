import { expect, it } from 'vitest';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { level } from '../../src/test-levels/levels/e2e-iic13-vergleich';
import { iic13TrackPose } from '../../src/rendering/iic13-vehicle';
import { nearest } from '../../src/simulation/geometry';
import { placedIic13 } from '../../src/rendering/iic13-model';
import { iic13Anchors } from '../../src/rendering/iic13-anchors';
import { IIC13_SHIFT, iic13AxleX } from '../../src/rendering/iic13-spec';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { g10Crates } from '../../src/rendering/g10-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { IIC13_GEOMETRY as G } from '../../src/shared/iic13-geometry';
import { wagonClass } from '../../src/simulation/wagon-classes';
const ids = (loaded = false) => placedIic13(loaded).map((p) => p.id);
it('keeps buffers, couplings and simulation length on the same frame ends', () => {
  const a = iic13Anchors();
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(G.length);
  expect(a['couplingTrigger:1'].x).toBeCloseTo(G.length / 2);
  expect(wagonClass(G.model)).toMatchObject({
    length: G.length,
    axles: 3,
    axleBase: 6.8,
    cab: 'always',
  });
  expect(a['tail:round:1'].y).toBe(-0.875);
  expect(a['tail:round:-1'].y).toBe(0.875);
  expect(a.cargo.z).toBe(G.floor);
});
it('carries three wheelsets 3.4 m apart under the body centre', () => {
  const a = iic13Anchors(),
    parts = placedIic13();
  expect([-1, 0, 1].map((i) => a['axle:' + i].x)).toEqual(
    [-3.4, 0, 3.4].map((x) => x - IIC13_SHIFT),
  );
  for (const i of [0, 1, 2]) {
    const axle = parts.find((p) => p.id === 'iic13:axle:' + i)!;
    expect(axle.position.x).toBeCloseTo(iic13AxleX(i === 2 ? 0 : i * 2 - 1));
  }
  for (const end of [-1, 0, 1])
    for (const side of [-1, 1]) expect(a[`wheel:${end}:${side}`].z).toBe(0);
  expect(ids().filter((id) => id.startsWith('iic13:brakes:'))).toHaveLength(4);
});
it('has a brakeman cab, full-length running boards on both sides and the G wagon crates', () => {
  const parts = placedIic13(true);
  expect(brakeCabMount(parts)).toBeTruthy();
  expect(ids()).toEqual(
    expect.arrayContaining(['iic13:running-board:-1', 'iic13:running-board:1']),
  );
  expect(ids().some((id) => id.includes('door-step'))).toBe(false);
  for (const side of [-1, 1]) {
    const [board] = parts.find((p) => p.id === 'iic13:running-board:' + side)!
      .shapes as { size: { x: number } }[];
    expect(board.size.x).toBeGreaterThan(10.6);
  }
  expect(parts.find((p) => p.id === 'iic13:cargo:crates')?.shapes).toEqual(
    g10Crates()[0].shapes,
  );
  expect(ids(false)).not.toContain('iic13:cargo:crates');
});
it('opens only the loading-side door', () => {
  const closed = placedIic13(),
    open = placedIic13(false, 0, { door: 1, doorSide: -1 });
  for (const side of [-1, 1]) {
    const id = 'iic13:door:' + side;
    expect(
      open.find((p) => p.id === id)!.position.x -
        closed.find((p) => p.id === id)!.position.x,
    ).toBeCloseTo(side < 0 ? 1.87 : 0);
  }
});
it('uses confirmed loading orders for its doors and keeps moving wagons closed', () => {
  const s = cargoDoorState(),
    o = s.orders[0],
    v = s.vehicles[o.vehicleId],
    c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  v.model = G.model;
  expect(cargoDoorStates(s).get(v.id)?.door).toBe(1);
  c.speed = 1;
  expect(cargoDoorStates(s).has(v.id)).toBe(false);
});
it('keeps personnel on the steps and outer wheels on the rails in both orientations', () => {
  const s = level.build();
  const wagons = Object.values(s.vehicles).filter((v) => v.model === G.model);
  expect(wagons.map((v) => v.facing).sort()).toEqual([-1, 1]);
  for (const v of wagons) {
    for (const end of [-1, 1] as const)
      expect(wagonPersonnelAnchor(v, end)).toEqual(
        iic13Anchors()['shunter:' + end],
      );
    const pose = iic13TrackPose(s, v);
    for (const end of [-1, 1]) {
      const x = iic13AxleX(end);
      expect(
        nearest(s.network.edges.bogen.geometry, {
          x: pose.x + Math.cos(pose.angle) * x,
          y: pose.y + Math.sin(pose.angle) * x,
        }).separation,
      ).toBeLessThan(0.05);
    }
  }
});
