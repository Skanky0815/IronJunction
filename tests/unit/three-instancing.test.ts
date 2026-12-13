import { describe, expect, it } from 'vitest';
import { Geometry } from '../../src/rendering/scene';
import {
  BufferAttribute,
  BufferGeometry,
  InstancedMesh,
  Matrix4,
  MeshDepthMaterial,
  ShaderMaterial,
  Sphere,
} from 'three';
import type { Object3D } from 'three';
import { releaseAfterUpload } from '../../src/rendering/gpu/gpu-release';
import { geometryKey } from '../../src/rendering/three/geometry-key';
import {
  batchCapacity,
  disposeBatch,
} from '../../src/rendering/three/three-batches';
import { createGeometries } from '../../src/rendering/three/three-geometry';
import { createInstancer } from '../../src/rendering/three/three-instances';
import type { Member } from '../../src/rendering/three/three-instances';
import {
  THREE_MODEL_FRAGMENT,
  THREE_MODEL_VERTEX,
} from '../../src/rendering/three/three-shader';

function source(glow = false) {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(9), 3),
  );
  geometry.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2]), 1));
  return {
    geometry,
    material: new ShaderMaterial(),
    depth: new MeshDepthMaterial(),
    glow,
    casts: true,
  };
}

const member = (): Member => ({ group: null });
const at = (x: number) => new Matrix4().makeTranslation(x, 2, 0);
const PLACE = new Float32Array([7, 9, 0, 1]);

describe('instanced model batches', () => {
  it('groups models only once two of them share geometry and material', () => {
    const instancer = createInstancer(new Sphere()),
      [a, b, other] = [member(), member(), member()],
      lamp = source();
    instancer.join('lamp', a, () => lamp);
    instancer.join('house', other, source);
    expect(a.group).toBeNull();
    instancer.join('lamp', b, () => lamp);
    expect(a.group).toBe(b.group);
    expect(a.group!.members).toBe(2);
    expect(other.group).toBeNull();
    expect(instancer.counts().groups).toBe(1);
  });

  it('draws every member of a run in one instanced call', () => {
    const instancer = createInstancer(new Sphere()),
      members = Array.from({ length: 5 }, member),
      lamp = source(),
      list: Object3D[] = [];
    for (const m of members) instancer.join('lamp', m, () => lamp);
    instancer.begin();
    for (const [i, m] of members.entries())
      instancer.show(m.group!, list, at(i * 10), PLACE);
    instancer.finish();
    expect(list).toHaveLength(1);
    const batch = list[0] as InstancedMesh;
    expect(batch.count).toBe(5);
    expect(batch.geometry.attributes.position).toBe(
      lamp.geometry.attributes.position,
    );
    expect(batch.geometry.index).toBe(lamp.geometry.index);
    expect(batch.instanceMatrix.array[3 * 16 + 12]).toBe(30);
    expect(instancer.counts().instances).toBe(5);
  });

  it('keeps runs apart so flat content stays between them', () => {
    const instancer = createInstancer(new Sphere()),
      members = Array.from({ length: 4 }, member),
      lamp = source(),
      [first, second]: Object3D[][] = [[], []];
    for (const m of members) instancer.join('lamp', m, () => lamp);
    instancer.begin();
    instancer.show(members[0].group!, first, at(0), PLACE);
    instancer.show(members[1].group!, first, at(1), PLACE);
    instancer.show(members[2].group!, second, at(2), PLACE);
    instancer.show(members[3].group!, second, at(3), PLACE);
    instancer.finish();
    expect(first).toHaveLength(1);
    expect(second).toHaveLength(1);
    expect(first[0]).not.toBe(second[0]);
    expect((second[0] as InstancedMesh).count).toBe(2);
  });

  it('uploads instance data only when a member moved or left', () => {
    const instancer = createInstancer(new Sphere()),
      members = [member(), member(), member()],
      lamp = source(true);
    for (const m of members) instancer.join('lamp', m, () => lamp);
    const draw = (x: number, count = 3) => {
      const list: Object3D[] = [];
      instancer.begin();
      for (const m of members.slice(0, count))
        instancer.show(m.group!, list, at(x), PLACE);
      instancer.finish();
      return list[0] as InstancedMesh;
    };
    const batch = draw(1),
      place = batch.geometry.attributes.aPlace as BufferAttribute,
      matrices = batch.instanceMatrix.version,
      places = place.version;
    expect([...place.array.slice(0, 2)]).toEqual([7, 9]);
    expect(draw(1)).toBe(batch);
    expect(batch.instanceMatrix.version).toBe(matrices);
    expect(draw(1, 2).count).toBe(2);
    expect(batch.instanceMatrix.version).toBe(matrices);
    draw(4);
    expect(batch.instanceMatrix.version).toBe(matrices + 1);
    expect(place.version).toBe(places);
  });

  it('casts shadows from one batch that survives the hidden main view', () => {
    const bounds = new Sphere(),
      instancer = createInstancer(bounds),
      members = [member(), member()],
      lamp = source(),
      casters: Object3D[] = [],
      list: Object3D[] = [];
    for (const m of members) instancer.join('lamp', m, () => lamp);
    instancer.begin();
    instancer.show(members[0].group!, list, at(0), PLACE);
    for (const m of members) instancer.cast(m.group!, casters, at(5), PLACE);
    instancer.finish();
    const shadow = casters[0] as InstancedMesh;
    expect(casters).toHaveLength(1);
    expect(shadow).not.toBe(list[0]);
    expect(shadow.count).toBe(2);
    expect(shadow.castShadow).toBe(true);
    expect(shadow.frustumCulled).toBe(true);
    expect(shadow.boundingSphere).toBe(bounds);
    expect((list[0] as InstancedMesh).frustumCulled).toBe(false);
    expect(shadow.customDepthMaterial).toBe(lamp.depth);
  });

  it('grows with its members and frees the group with the last one', () => {
    const instancer = createInstancer(new Sphere()),
      lamp = source(),
      members = Array.from({ length: 9 }, member),
      leave = members.map((m) => instancer.join('lamp', m, () => lamp)),
      draw = () => {
        const list: Object3D[] = [];
        instancer.begin();
        for (const m of members)
          if (m.group) instancer.show(m.group, list, at(1), PLACE);
        instancer.finish();
        return list[0] as InstancedMesh;
      };
    expect(draw().instanceMatrix.count).toBe(batchCapacity(9));
    expect(batchCapacity(9)).toBe(16);
    expect(batchCapacity(2)).toBe(4);
    const group = members[0].group!;
    leave.forEach((go) => go());
    expect(group.members).toBe(0);
    expect(group.main).toHaveLength(0);
    expect(instancer.counts().groups).toBe(0);
  });

  it('leaves the shared vertex buffers alone when a batch is freed', () => {
    const instancer = createInstancer(new Sphere()),
      lamp = source(true),
      members = [member(), member()],
      list: Object3D[] = [];
    for (const m of members) instancer.join('lamp', m, () => lamp);
    instancer.begin();
    instancer.show(members[0].group!, list, at(0), PLACE);
    const batch = members[0].group!.main[0];
    disposeBatch(batch);
    expect(Object.keys(batch.mesh.geometry.attributes)).toEqual(['aPlace']);
    expect(batch.mesh.geometry.index).toBeNull();
    expect(lamp.geometry.attributes.position.array).toHaveLength(9);
  });

  it('transforms normals and window lights per instance in the shader', () => {
    expect(THREE_MODEL_VERTEX).toContain(
      'mat3(modelMatrix) * (mat3(instanceMatrix) * objectNormal)',
    );
    expect(THREE_MODEL_VERTEX).toContain(
      '#define uPlace vec4(aPlace.xy, 0.0, 0.0)',
    );
    expect(THREE_MODEL_FRAGMENT).not.toContain('instanceMatrix');
  });

  it('gives every lettered instance its own number row', () => {
    const instancer = createInstancer(new Sphere()),
      plates = [member(), member()],
      lettered = { ...source(), letters: true },
      list: Object3D[] = [];
    for (const m of plates) instancer.join('plate', m, () => lettered);
    instancer.begin();
    instancer.show(plates[0].group!, list, at(0), PLACE, 3);
    instancer.show(plates[1].group!, list, at(20), PLACE, 8);
    instancer.finish();
    const batch = list[0] as InstancedMesh,
      place = batch.geometry.getAttribute('aPlace');
    expect(list).toHaveLength(1);
    expect(batch.count).toBe(2);
    expect([place.getZ(0), place.getZ(1)]).toEqual([3, 8]);
    expect(THREE_MODEL_VERTEX).toContain('#define uText aPlace.z');
    expect(THREE_MODEL_VERTEX).toContain('numberSlot(aGlyph.x, uText)');
  });
});

function directGeometry(shift = 0, glow = false) {
  const position = new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, shift]);
  return releaseAfterUpload(
    new Geometry({
      attributes: {
        aPosition: { buffer: position, format: 'float32x3' },
        aNormal: { buffer: new Int8Array(12), format: 'snorm8x4' },
        ...(glow && {
          aGlow: { buffer: new Float32Array(12), format: 'float32x4' },
        }),
      },
      indexBuffer: new Uint16Array([0, 1, 2]),
    }),
  );
}

describe('shared geometry of identical models', () => {
  it('gives equal vertex data one key and any difference another', () => {
    const key = geometryKey(directGeometry());
    expect(key).not.toBeNull();
    expect(geometryKey(directGeometry())).toBe(key);
    expect(geometryKey(directGeometry(0.001))).not.toBe(key);
    expect(geometryKey(directGeometry(0, true))).not.toBe(key);
  });

  it('uploads identical geometries once and frees them with the last user', () => {
    const geometries = createGeometries(),
      [a, b, c] = [directGeometry(), directGeometry(), directGeometry(2)],
      shared = geometries.of(a);
    expect(geometries.of(b)).toBe(shared);
    expect(geometries.of(c)).not.toBe(shared);
    expect(geometries.count()).toBe(2);
    let disposed = 0;
    shared.geometry.addEventListener('dispose', () => disposed++);
    a.destroy();
    expect(disposed).toBe(0);
    expect(geometries.of(b)).toBe(shared);
    b.destroy();
    expect(disposed).toBe(1);
    expect(geometries.count()).toBe(1);
  });
});
