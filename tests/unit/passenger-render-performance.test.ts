import { expect, it, vi } from 'vitest';
import { Container } from '../../src/rendering/scene';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';
import { vehiclePoses } from '../../src/simulation/track';
import { DisplayPool } from '../../src/rendering/display-pool';
import { drawWorldPassengers } from '../../src/rendering/world-view-passengers';
import { personnelDrawing } from '../../src/rendering/personnel-drawing';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import type { FrameDraw } from '../../src/rendering/world-view-overlays';
import { stationPopulation } from '../../src/rendering/station-passenger-plan';
import { stationPeople } from '../../src/rendering/station-passenger-model';
vi.mock('../../src/rendering/personnel-drawing', () => ({
  personnelDrawing: vi.fn((_parts, _angle, id) => new Container({ label: id })),
}));
it('reuses passenger geometry while coaches move, turn and temporarily leave the scene', () => {
  const state = compartmentCoachGameSetup();
  const frame = { s: state, element: { dataset: {} } } as unknown as FrameDraw;
  const pool = new DisplayPool<Container>();
  const poses = vehiclePoses(state);
  gpuScope(() => drawWorldPassengers(frame, pool, poses));
  const first = [...pool.layer.children];
  const { count, seed } = stationPopulation(state);
  const figures = stationPeople(state.network, count, seed).people.length;
  const builds = vi.mocked(personnelDrawing).mock.calls.length;
  expect(builds).toBe(figures + 4);
  for (let i = 0; i < 100; i++) {
    const moving = poses.map((p) => ({
      ...p,
      x: p.x + i,
      angle: (i * Math.PI) / 50,
    }));
    gpuScope(() => drawWorldPassengers(frame, pool, moving));
  }
  gpuScope(() => drawWorldPassengers(frame, pool, []));
  expect(pool.layer.children.filter((p) => p.visible)).toHaveLength(figures);
  gpuScope(() => drawWorldPassengers(frame, pool, poses));
  expect(pool.layer.children).toEqual(first);
  expect(vi.mocked(personnelDrawing)).toHaveBeenCalledTimes(builds);
  pool.layer.destroy({ children: true });
});
