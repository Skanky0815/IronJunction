import { Geometry, Mesh, State } from 'pixi.js';
import type { Point } from '../../shared/types';
import { TERRAIN_RELIEF_VERTEX } from './terrain-shader';
import { terrainShader } from './terrain-mesh';
import type { TerrainTextures } from './terrain-materials';
import type { TerrainWeights } from './terrain-weights';
import { releaseAfterUpload } from '../gpu/gpu-release';
import { spikeReliefs, threeEngine } from '../three-spike/registry';

const STEP = 0.5;
const SINK = 0.01;

function grid({ bounds: b }: TerrainWeights, heightAt: (p: Point) => number) {
  const columns = Math.ceil((b.right - b.left) / STEP) + 1,
    rows = Math.ceil((b.bottom - b.top) / STEP) + 1,
    position = new Float32Array(columns * rows * 3);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const x = Math.min(b.right, b.left + i * STEP),
        y = Math.min(b.bottom, b.top + j * STEP),
        h = heightAt({ x, y });
      position.set([x, y, h > 0 ? h : -SINK], (j * columns + i) * 3);
    }
  return { columns, rows, position };
}

function indices(columns: number, rows: number) {
  const index = new Uint32Array((columns - 1) * (rows - 1) * 6);
  let n = 0;
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < columns - 1; i++) {
      const a = j * columns + i,
        b = a + columns;
      index.set([a, a + 1, b + 1, a, b + 1, b], n);
      n += 6;
    }
  return index;
}

export function createReliefMesh(
  weights: TerrainWeights,
  textures: TerrainTextures,
  heightAt: (p: Point) => number,
  fade: number,
) {
  const g = grid(weights, heightAt),
    index = indices(g.columns, g.rows);
  if (threeEngine) spikeReliefs.push({ position: g.position, index });
  const geometry = releaseAfterUpload(
    new Geometry({
      attributes: { aPosition: { buffer: g.position, format: 'float32x3' } },
      indexBuffer: index,
    }),
    'terrain-relief',
  );
  const shader = terrainShader(weights, textures, {
    fade,
    vertex: TERRAIN_RELIEF_VERTEX,
  });
  const mesh = new Mesh({ geometry, shader, label: 'terrain-relief' });
  mesh.state = State.for2d();
  mesh.state.depthTest = true;
  mesh.state.depthMask = true;
  mesh.eventMode = 'none';
  return mesh;
}
