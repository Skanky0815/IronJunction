import { Geometry, Mesh, State } from '../scene';
import type { Point } from '../../shared/types';
import { reliefVertex, TERRAIN_RELIEF_VERTEX } from './terrain-shader';
import { terrainShader } from './terrain-mesh';
import type { TerrainTextures } from './terrain-materials';
import type { TerrainWeights } from './terrain-weights';
import { releaseAfterUpload } from '../gpu/gpu-release';
import { addShadowReceiver } from '../three/model-engine';

const SINK = 0.01;

function grid(
  { bounds: b }: TerrainWeights,
  heightAt: (p: Point) => number,
  step: number,
) {
  const columns = Math.ceil((b.right - b.left) / step) + 1,
    rows = Math.ceil((b.bottom - b.top) / step) + 1,
    position = new Float32Array(columns * rows * 3);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const x = Math.min(b.right, b.left + i * step),
        y = Math.min(b.bottom, b.top + j * step),
        h = heightAt({ x, y });
      position.set([x, y, h === 0 ? -SINK : h], (j * columns + i) * 3);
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

function slopes({ position, columns, rows }: ReturnType<typeof grid>) {
  const data = new Float32Array(columns * rows * 2);
  const gradient = (a: number, b: number, axis: number) =>
    (position[3 * b + 2] - position[3 * a + 2]) /
    (position[3 * b + axis] - position[3 * a + axis] || 1);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const k = j * columns + i;
      data[2 * k] = gradient(i ? k - 1 : k, i + 1 < columns ? k + 1 : k, 0);
      data[2 * k + 1] = gradient(
        j ? k - columns : k,
        j + 1 < rows ? k + columns : k,
        1,
      );
    }
  }
  return { buffer: data, format: 'float32x2' as const };
}

export function createReliefMesh(
  weights: TerrainWeights,
  textures: TerrainTextures,
  heightAt: (p: Point) => number,
  fade: number,
  step = 0.5,
  lit = false,
) {
  const g = grid(weights, heightAt, step);
  addShadowReceiver(g);
  const geometry = reliefGeometry(g, lit);
  const shader = terrainShader(weights, textures, {
    fade,
    vertex: lit ? reliefVertex(true) : TERRAIN_RELIEF_VERTEX,
  });
  const mesh = new Mesh({ geometry, shader, label: 'terrain-relief' });
  mesh.relief = true;
  mesh.state = State.for2d();
  mesh.state.depthTest = true;
  mesh.state.depthMask = true;
  return mesh;
}

function reliefGeometry(g: ReturnType<typeof grid>, lit: boolean) {
  const index = indices(g.columns, g.rows);
  return releaseAfterUpload(
    new Geometry({
      attributes: {
        aPosition: { buffer: g.position, format: 'float32x3' },
        ...(lit ? { aSlope: slopes(g) } : {}),
      },
      indexBuffer: index,
    }),
    'terrain-relief',
  );
}
