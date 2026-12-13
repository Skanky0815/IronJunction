import { describe, expect, it, vi } from 'vitest';
import { Shader, type GlProgram, type TextureSource } from 'pixi.js';
import { createGpuModel } from '../../src/rendering/gpu/gpu-model';
import { modelArrays } from '../../src/rendering/gpu/gpu-faces';
import {
  createPosedModel,
  createPoseTable,
  poseTableOf,
  posedFaces,
} from '../../src/rendering/gpu/gpu-pose';
import {
  modelFragment,
  modelVertex,
  MODEL_VERTEX,
  POSE_COLUMNS,
  POSE_GLSL,
} from '../../src/rendering/gpu/gpu-shader';
import { POSE_FLOATS, restPose } from '../../src/rendering/modular/shape-pose';
import { placedT3MovingParts } from '../../src/rendering/t3-moving-parts';
import {
  POSE_DEPTH_HEAD,
  POSE_POINT,
  THREE_MODEL_VERTEX,
} from '../../src/rendering/three/three-shader';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

function recorder() {
  const calls: { vertices: number; pose: unknown }[] = [];
  let version = 0;
  return {
    calls,
    setFaces(
      faces: { points: unknown[] }[],
      _palette?: unknown,
      pose?: unknown,
    ) {
      version++;
      calls.push({
        vertices: faces.reduce((n, f) => n + f.points.length, 0),
        pose,
      });
    },
    version: () => version,
    repaint: () => version++,
    releasePose: vi.fn(),
  };
}

describe('Gelenktabelle', () => {
  it('legt je Gelenk drei Texel in Zeilen fester Breite ab', () => {
    const table = createPoseTable(POSE_COLUMNS + 1);
    expect(table.source.width).toBe(POSE_COLUMNS * 3);
    expect(table.source.height).toBe(2);
    expect(table.data).toHaveLength(2 * POSE_COLUMNS * POSE_FLOATS);
    expect(table.source.format).toBe('rgba32float');
    expect(table.source.scaleMode).toBe('nearest');
    expect(poseTableOf(table.source)).toBe(table);
  });

  it('gibt jedem Eckpunkt das Gelenk seines Bauteils', () => {
    const rest = restPose(placedT3MovingParts(0, 0)),
      faces = posedFaces(rest),
      arrays = modelArrays(faces, []);
    expect(arrays.bone).toHaveLength(arrays.position.length / 3);
    expect(Math.max(...arrays.bone)).toBe(rest.bones - 1);
    expect(new Set(arrays.bone).size).toBe(rest.bones);
    expect(faces.reduce((n, f) => n + f.points.length, 0)).toBe(
      assemblyFaces(placedT3MovingParts(0, 0)).reduce(
        (n, f) => n + f.points.length,
        0,
      ),
    );
    expect(
      modelArrays(assemblyFaces(placedT3MovingParts(0, 0)), []).bone,
    ).toHaveLength(0);
  });
});

describe('bewegtes Modell', () => {
  it('löst alle Shader vor Austausch und Freigabe der Gelenktabelle', () => {
    const factory = vi
      .spyOn(Shader, 'from')
      .mockImplementation(
        ({ resources }) =>
          new Shader({
            glProgram: {} as GlProgram,
            resources: resources ?? {},
          }),
      );
    try {
      const model = createGpuModel();
      const posed = createPosedModel(model);
      const parts = placedT3MovingParts(0, 0);
      const listeners: number[] = [];
      const track = () => {
        const shader = factory.mock.results.at(-1)!.value as Shader;
        const source = shader.resources.uPose as TextureSource;
        source.once('destroy', () =>
          listeners.push(source.listenerCount('change')),
        );
      };
      posed.pose(parts);
      track();
      posed.pose(parts.filter((part) => part.shapes.length > 0).slice(0, 1));
      track();
      posed.destroy();
      posed.destroy();
      model.root.destroy({ children: true });
      expect(listeners).toEqual([0, 0]);
    } finally {
      factory.mockRestore();
    }
  });

  it('baut die Geometrie einmal und bewegt danach nur Matrizen', () => {
    const model = recorder(),
      posed = createPosedModel(model as never);
    posed.pose(placedT3MovingParts(0, 0));
    posed.pose(placedT3MovingParts(0, 0.3));
    const built = model.calls.length,
      table = poseTableOf(model.calls.at(-1)!.pose as never)!,
      before = table.data.slice();
    for (let turn = 1; turn < 40; turn++)
      posed.pose(placedT3MovingParts(0, 0.3 + turn * 0.17));
    expect(model.calls).toHaveLength(built);
    expect(built).toBeLessThanOrEqual(2);
    expect(table.data).not.toEqual(before);
    expect(model.calls[0].vertices).toBe(model.calls.at(-1)!.vertices);
  });

  it('baut neu, wenn jemand anderes das Modell übermalt hat', () => {
    const model = recorder(),
      posed = createPosedModel(model as never);
    posed.pose(placedT3MovingParts(0, 0));
    posed.pose(placedT3MovingParts(0, 0.3));
    const built = model.calls.length;
    model.repaint();
    posed.pose(placedT3MovingParts(0, 0.6));
    expect(model.calls).toHaveLength(built + 1);
  });
});

describe('Gelenkshader', () => {
  it('teilt die Matrixabfrage zwischen Pixi, Three und der Schattenkarte', () => {
    expect(modelVertex(false, true)).toContain(POSE_GLSL);
    expect(THREE_MODEL_VERTEX).toContain(POSE_GLSL);
    expect(POSE_DEPTH_HEAD).toContain(POSE_GLSL);
    expect(POSE_DEPTH_HEAD).toContain('#define MODEL_POSE');
    expect(POSE_POINT).toContain('poseMatrix(aBone)');
    expect(POSE_GLSL).toContain(`b % ${POSE_COLUMNS}`);
  });

  it('lässt den Shader unbewegter Modelle unverändert', () => {
    expect(MODEL_VERTEX).not.toContain('uPose');
    expect(MODEL_VERTEX).not.toContain('#version');
    expect(modelVertex(false, true).startsWith('#version 300 es')).toBe(true);
    expect(modelFragment(false, true).startsWith('#version 300 es')).toBe(true);
    expect(modelVertex(false, true)).toContain(
      'normalize(mat3(pose) * aNormal)',
    );
  });
});
