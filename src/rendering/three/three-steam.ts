import {
  BufferAttribute,
  DynamicDrawUsage,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  Mesh,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';
import { PUFF_FLOATS } from '../steam/steam-field';
import type { SteamField } from '../steam/steam-field';
import { WIND } from '../steam/steam-puffs';
import { STEAM_FRAGMENT, STEAM_VERTEX } from '../steam/steam-shader';
import { steamView } from '../steam/steam-view';
import type { CameraView } from '../world-view-types';
import type { SharedUniforms } from './three-materials';

type Viewport = { clientWidth: number; clientHeight: number };

function steamMaterial(shared: SharedUniforms) {
  return new ShaderMaterial({
    vertexShader: STEAM_VERTEX,
    fragmentShader: STEAM_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uWind: { value: new Vector3(WIND.x, WIND.y, WIND.z) },
      uPixel: { value: new Vector2() },
      uDepth: { value: 0 },
      uToSun: { value: new Vector3() },
      uSun: shared.uSun,
      uDay: shared.uDay,
      uLightTone: shared.uLightTone,
      uLightAim: shared.uLightAim,
      uLightArea: shared.uLightArea,
    },
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
  });
}

function steamGeometry(field: SteamField) {
  const geometry = new InstancedBufferGeometry(),
    puffs = new InstancedInterleavedBuffer(field.data, PUFF_FLOATS);
  puffs.setUsage(DynamicDrawUsage);
  geometry.setAttribute(
    'position',
    new BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  ['aSpot', 'aPush', 'aLook', 'aMood'].forEach((name, i) =>
    geometry.setAttribute(
      name,
      new InterleavedBufferAttribute(puffs, 4, i * 4),
    ),
  );
  geometry.instanceCount = 0;
  return { geometry, puffs };
}

function steamMesh(field: SteamField, material: ShaderMaterial) {
  const { geometry, puffs } = steamGeometry(field),
    mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  return { mesh, puffs, field, version: -1 };
}

type Shown = ReturnType<typeof steamMesh>;

function refresh(shown: Shown, field: SteamField) {
  shown.mesh.geometry.instanceCount = field.used;
  if (field.version === shown.version) return;
  shown.version = field.version;
  shown.puffs.clearUpdateRanges();
  shown.puffs.addUpdateRange(0, field.used * PUFF_FLOATS);
  shown.puffs.needsUpdate = true;
}

function aimCabSteam(
  cab: number[],
  u: ShaderMaterial['uniforms'],
  sun: SharedUniforms['uSun']['value'],
) {
  const axis = (i: number) => new Vector3(cab[i], cab[i + 1], cab[i + 2]);
  const right = axis(0),
    up = axis(4),
    light = new Vector3(sun.x, sun.y, sun.z);
  u.uPixel.value.set(right.length(), up.length());
  u.uDepth.value = 0;
  u.uToSun.value
    .set(
      right.normalize().dot(light),
      up.normalize().dot(light),
      -axis(12).dot(light),
    )
    .normalize();
}
export function createSteamCloud(shared: SharedUniforms) {
  const material = steamMaterial(shared);
  let shown: Shown | null = null;
  return {
    show(field: SteamField, time: number) {
      if (shown?.field !== field) {
        shown?.mesh.geometry.dispose();
        shown = steamMesh(field, material);
      }
      material.uniforms.uTime.value = field.clock(time);
      refresh(shown, field);
    },
    aim(view: CameraView, size: Viewport, cab?: number[]) {
      const u = material.uniforms,
        sun = shared.uSun.value,
        { pixel, depth, toSun } = steamView(view, size, [sun.x, sun.y, sun.z]);
      if (cab) return aimCabSteam(cab, u, sun);
      u.uPixel.value.fromArray(pixel);
      u.uDepth.value = depth;
      u.uToSun.value.fromArray(toSun);
    },
    drawable: () => (shown?.mesh.geometry.instanceCount ? shown.mesh : null),
    dispose() {
      shown?.mesh.geometry.dispose();
      material.dispose();
    },
  };
}
export type SteamCloud = ReturnType<typeof createSteamCloud>;
