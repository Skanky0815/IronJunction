import { describe, expect, it } from 'vitest';
import { Matrix4, Vector3 } from 'three';
import {
  GLOW_VERTEX,
  MODEL_FRAGMENT,
  MODEL_VERTEX,
  SAMPLE_MATERIAL,
  SAMPLERS,
} from '../../src/rendering/gpu/gpu-shader';
import { ModelMesh } from '../../src/rendering/three/model-engine';
import { boundingSphere } from '../../src/rendering/three/three-geometry';
import { placeModel } from '../../src/rendering/three/three-placement';
import { scanRuns } from '../../src/rendering/three/three-runs';
import {
  THREE_MODEL_FRAGMENT,
  THREE_MODEL_VERTEX,
} from '../../src/rendering/three/three-shader';

const model = (renderable = true) =>
  Object.assign(Object.create(ModelMesh.prototype) as ModelMesh, {
    localDisplayStatus: renderable ? 7 : 0,
    groupAlpha: 1,
  });
const flat = { renderPipeId: 'batch' };
const instructions = (list: unknown[]) => ({
  instructions: [...list, 'stale'],
  instructionSize: list.length,
});

describe('model runs between flat map content', () => {
  it('ends a run wherever Pixi draws something else', () => {
    const [a, b, c, d] = [model(), model(), model(), model()];
    const runs = scanRuns(instructions([a, b, flat, c, flat, flat, d]), {
      order: [],
      ends: new Set(),
    });
    expect(runs.order).toEqual([a, b, c, d]);
    expect([...runs.ends]).toEqual([b, c, d]);
  });

  it('skips hidden models and follows nested render groups', () => {
    const [a, hidden, inner, last] = [model(), model(false), model(), model()];
    const group = { instructionSet: instructions([inner]) };
    const runs = scanRuns(instructions([a, hidden, group, last]), {
      order: [],
      ends: new Set(),
    });
    expect(runs.order).toEqual([a, inner, last]);
    expect([...runs.ends]).toEqual([a, inner, last]);
  });
});

describe('Three.js model shader', () => {
  it('shares glow and material sampling with the Pixi shader', () => {
    expect(THREE_MODEL_VERTEX).toContain(GLOW_VERTEX);
    expect(THREE_MODEL_FRAGMENT).toContain(SAMPLE_MATERIAL);
    expect(MODEL_FRAGMENT).toContain(SAMPLE_MATERIAL);
    expect(THREE_MODEL_FRAGMENT.match(/uniform sampler2D uT/g)).toHaveLength(
      SAMPLERS,
    );
  });

  it('lights faces with the Pixi formula and only adds the shadow shade', () => {
    expect(MODEL_VERTEX).toContain(
      '(aMaterial.y + aMaterial.z * mix(uDay.w, diffuse, uSun.w)) * uDay.rgb',
    );
    expect(THREE_MODEL_FRAGMENT).toContain(
      '(vLight.x + vLight.y * mix(uDay.w, vDiffuse, uSun.w)) * uDay.rgb * shade',
    );
    expect(THREE_MODEL_VERTEX).toContain('vLight = aMaterial.yz;');
    expect(THREE_MODEL_FRAGMENT).toContain(
      'mix(vColor * t.rgb, vOverlay.rgb, vOverlay.a) * light',
    );
    expect(THREE_MODEL_VERTEX).toContain(
      'gl_Position.z -= aMaterial.w / 4096.0',
    );
  });
});

describe('model placement', () => {
  const pixi = (
    p: Vector3,
    yaw: number,
    lift: number,
    [cr, sr, px, pz]: number[],
  ) => {
    const ax = p.x - px,
      az = p.z - pz,
      x = ax * cr - az * sr + px,
      z = ax * sr + az * cr + pz,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    return new Vector3(x * c - p.y * s, x * s + p.y * c, z + lift);
  };

  it('applies roll, yaw, lift and the ground position like the Pixi shader', () => {
    const roll = [Math.cos(0.4), Math.sin(0.4), 1.2, 0.5],
      at = {
        uPlace: new Float32Array([7, 9, 0.8, 1]),
        uRoll: new Float32Array(roll),
        uLift: 0.36,
      },
      matrix = new Matrix4();
    placeModel(matrix, { a: 1, b: 0, c: 0, d: 1, tx: 120, ty: -45 }, at);
    for (const p of [new Vector3(0, 0, 0), new Vector3(2.5, -1, 3.2)]) {
      const expected = pixi(p, 0.8, 0.36, [...at.uRoll]).add(
        new Vector3(120, -45, 0),
      );
      const placed = p.clone().applyMatrix4(matrix);
      expect(placed.distanceTo(expected)).toBeLessThan(1e-5);
    }
  });

  it('bounds a geometry before its vertex data is released', () => {
    const sphere = boundingSphere([0, 0, 0, 4, 0, 0, 4, 3, 0, 0, 3, 12]);
    expect(sphere.center.toArray()).toEqual([2, 1.5, 6]);
    expect(sphere.radius).toBeCloseTo(6.5, 9);
  });
});
