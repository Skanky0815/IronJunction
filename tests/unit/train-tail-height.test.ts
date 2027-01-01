import { expect, it } from 'vitest';
import { DisplayPool } from '../../src/rendering/display-pool';
import { gpuLift, gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { Container, Mesh, UniformGroup } from '../../src/rendering/scene';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import type { FrameDraw } from '../../src/rendering/world-view-overlays';
import { drawTrainTailSignals } from '../../src/rendering/world-view-tail-signals';
import { level } from '../../src/test-levels/levels/e2e-t3-g10';
import { consistLength } from '../../src/simulation/track';

function placements(node: Container): UniformGroup[] {
  const group = node instanceof Mesh && node.shader?.resources.place;
  return group instanceof UniformGroup
    ? [group]
    : node.children.flatMap(placements);
}

it.each([1, -1] as const)(
  'führt alle Zugschlusszeichen mit dem Wagen über Kuppe und Gefälle, Ausrichtung %i',
  (facing) => {
    const s = level.build();
    const c = s.consists[0];
    const last = s.vehicles[c.vehicleIds.at(-1)!];
    last.facing = facing;
    c.movementMode = 'train';
    s.network.edges.strecke.geometry.profile = [
      [20, 0],
      [60, 2],
      [90, 2],
      [130, 0],
    ];
    const pool = new DisplayPool<Container>();
    const behind = new DisplayPool<Container>();
    const frame = { s, element: { dataset: {} } } as unknown as FrameDraw;
    const draw = (center: number) => {
      c.head = center + consistLength(s, c) - last.length / 2;
      gpuScope(() =>
        gpuLift(RAIL_LEVEL, () => drawTrainTailSignals(frame, pool, behind)),
      );
      return pool.item(c.id)!;
    };
    const signs = draw(10);
    const groups = placements(signs);
    expect(groups.length).toBeGreaterThan(0);
    for (const center of [40, 60, 75, 90, 110, 140]) {
      expect(draw(center)).toBe(signs);
      const pose = renderVehiclePoses(s).find((p) => p.id === last.id)!;
      for (const group of groups) {
        expect(group.uniforms.uLift).toBeCloseTo(RAIL_LEVEL + pose.trackHeight);
        expect(group.uniforms.uPitch).toBeCloseTo(pose.pitch, 6);
      }
    }
    pool.layer.destroy({ children: true });
    behind.layer.destroy({ children: true });
  },
);
