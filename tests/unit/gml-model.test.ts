import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { level } from '../../src/test-levels/levels/e2e-gml-vergleich';
import { gmlTrackPose } from '../../src/rendering/gml-vehicle';
import { nearest } from '../../src/simulation/geometry';
import { expect, it } from 'vitest';
import { placedGml, gmlAnchors } from '../../src/rendering/gml-model';
import { gmlSpec } from '../../src/rendering/gml-spec';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { g10Crates } from '../../src/rendering/g10-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { GML_GEOMETRY as G } from '../../src/shared/gml-geometry';
it.each([false, true])(
  'keeps buffers, wheel contact and supported personnel anchors for cab=%s',
  (cab) => {
    const s = gmlSpec(cab),
      a = gmlAnchors(cab),
      parts = placedGml(cab);
    expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(s.length);
    expect(a['axle:1'].x - a['axle:-1'].x).toBe(7);
    expect(a.cargo.z).toBe(1.3);
    expect(a['load:1'].z).toBe(1.3);
    for (const end of [-1, 1])
      for (const side of [-1, 1]) expect(a[`wheel:${end}:${side}`].z).toBe(0);
    expect(Boolean(brakeCabMount(parts))).toBe(cab);
    if (cab) expect(a['shunter:1'].z).toBeCloseTo(0.725);
    expect(a['tail:round:1'].y).toBe(-0.875);
    expect(a['tail:round:-1'].y).toBe(0.875);
  },
);
it('opens only the loading-side door away from the cab and uses the existing G wagon crates', () => {
  const closed = placedGml(true, true),
    open = placedGml(true, true, 0, { door: 1, doorSide: -1, cabDoor: 0 });
  for (const side of [-1, 1]) {
    const id = 'flat:gml-door:' + side;
    expect(
      open.find((p) => p.id === id)!.position.x -
        closed.find((p) => p.id === id)!.position.x,
    ).toBeCloseTo(side < 0 ? -2.24 : 0);
  }
  expect(closed.find((p) => p.id === 'flat:gml-cargo:crates')?.shapes).toEqual(
    g10Crates()[0].shapes,
  );
  expect(assemblyAnchor(open, 'flat:cab-door:1', 'hinge')).toEqual(
    assemblyAnchor(closed, 'flat:cab-door:1', 'hinge'),
  );
});
it.each([G.model, G.cabModel])(
  'uses confirmed loading orders for %s doors and keeps moving vehicles closed',
  (model) => {
    const s = cargoDoorState(),
      o = s.orders[0],
      v = s.vehicles[o.vehicleId],
      c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    v.model = model;
    expect(cargoDoorStates(s).get(v.id)?.door).toBe(1);
    c.speed = 1;
    expect(cargoDoorStates(s).has(v.id)).toBe(false);
  },
);

it('keeps personnel on both actual steps and wheel centres on the rails in either vehicle orientation', () => {
  const s = level.build();
  for (const v of Object.values(s.vehicles).filter(
    (v) => v.model === G.model || v.model === G.cabModel,
  )) {
    for (const end of [-1, 1] as const)
      expect(wagonPersonnelAnchor(v, end)).toEqual(
        gmlAnchors(v.brakeCab)['shunter:' + end],
      );
    const pose = gmlTrackPose(s, v),
      spec = gmlSpec(v.brakeCab);
    for (const end of [-1, 1]) {
      const x = end * 3.5 - spec.shift;
      expect(
        nearest(s.network.edges.bogen.geometry, {
          x: pose.x + Math.cos(pose.angle) * x,
          y: pose.y + Math.sin(pose.angle) * x,
        }).separation,
      ).toBeLessThan(0.05);
    }
  }
});
