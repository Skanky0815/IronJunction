import { expect, it } from 'vitest';
import { DisplayPool } from '../../src/rendering/display-pool';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { Container, Mesh, UniformGroup } from '../../src/rendering/scene';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import type { FrameDraw } from '../../src/rendering/world-view-overlays';
import { drawWorldPassengers } from '../../src/rendering/world-view-passengers';
import { levels } from '../../src/test-levels/levels/hoerprobe-strecke';

function placements(node: Container): UniformGroup[] {
  const group = node instanceof Mesh && node.shader?.resources.place;
  return group instanceof UniformGroup
    ? [group]
    : node.children.flatMap(placements);
}

it('führt die Reisenden im selben Wagen über die Brücke, die Rampe und zurück auf Geländehöhe', () => {
  const s = levels()
    .find((l) => l.id === 'hoerprobe-strecke-bruecke')!
    .build();
  const id = 'personenwagen-2';
  s.vehicles[id].load = s.vehicles[id].capacity;
  s.consists[0].head += 124;
  const pose = renderVehiclePoses(s).find((p) => p.id === id)!;
  expect(pose.trackHeight).toBe(6);
  const pool = new DisplayPool<Container>();
  const frame = { s, element: { dataset: {} } } as unknown as FrameDraw;
  const draw = (trackHeight: number, pitch: number) =>
    gpuScope(() =>
      drawWorldPassengers(frame, pool, [{ ...pose, trackHeight, pitch }]),
    );
  draw(pose.trackHeight, pose.pitch);
  const coach = pool.item(id)!;
  const groups = placements(coach);
  expect(groups.length).toBeGreaterThan(0);
  for (const [height, pitch] of [
    [6, 0],
    [3, -0.03],
    [0, 0],
  ]) {
    draw(height, pitch);
    expect(pool.item(id)).toBe(coach);
    for (const group of groups)
      expect(group.uniforms).toMatchObject({
        uLift: RAIL_LEVEL + height,
        uPitch: pitch,
      });
  }
  pool.layer.destroy({ children: true });
});
