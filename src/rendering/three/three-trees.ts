import { clearing } from '../vegetation-clearing';
import { clearingMaskSource } from '../clearing-mask';
import {
  BAKE_ELEVATIONS,
  cardHeight,
  levelShares,
} from '../vegetation-orientation';
import {
  BufferAttribute,
  DoubleSide,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LessDepth,
  Mesh,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector3,
  Vector4,
} from 'three';
import type { Texture, IUniform, Object3D, Sphere } from 'three';
import type { TextureSource } from '../scene';
import { CANOPY_STRIDE } from '../vegetation-shadows';
import type { SceneryShadows, TreeCard } from './model-engine';
import type { ShadowFit } from './shadow-fit';
import type { SharedUniforms } from './three-materials';
import {
  CANOPY,
  canopyCells,
  cardReach,
  CARD_STRIDE,
  selectCanopy,
  selectCards,
  sunCard,
  treeBox,
} from './tree-cards';
import type { CanopyCell, CardBounds, TreeBox } from './tree-cards';
import {
  CANOPY_FRAGMENT,
  CANOPY_VERTEX,
  TREE_FRAGMENT,
  TREE_SHADOW_FRAGMENT,
  TREE_SHADOW_VERTEX,
  TREE_VERTEX,
} from './tree-shader';

const SELF_CLEARANCE = 0.5;
const CANOPY_ID = -1;

type Light = {
  uView: IUniform<Vector4>;
  uToSun: IUniform<Vector4>;
  uSunCard: IUniform<Vector3>;
};
type Batch = {
  mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  sites: InstancedBufferAttribute;
  count: number;
};
type Group = Batch & {
  id: number;
  all: Float32Array;
  bounds: CardBounds;
  level: number;
};
type Canopy = Batch & { cells: CanopyCell[] };

function quadArrays({ x, y, width, height }: CardBounds, levels: number[]) {
  const corners = [x, y, x + width, y, x + width, y + height, x, y + height],
    position = levels.flatMap((z) =>
      corners.flatMap((v, i) => (i % 2 ? [v, z] : [v])),
    );
  return {
    position: new Float32Array(position),
    uv: new Float32Array(levels.flatMap(() => [0, 0, 1, 0, 1, 1, 0, 1])),
    index: levels.flatMap((_, i) =>
      [0, 1, 2, 0, 2, 3].map((corner) => corner + i * 4),
    ),
  };
}

function quad(bounds: CardBounds, stride: number, room: number, levels = [0]) {
  const geometry = new InstancedBufferGeometry(),
    { position, uv, index } = quadArrays(bounds, levels),
    sites = new InstancedBufferAttribute(
      new Float32Array(room * stride),
      stride,
    );
  sites.setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setAttribute('aSite', sites);
  geometry.setIndex(index);
  geometry.instanceCount = 0;
  return { geometry, sites };
}

function frozen<T extends Object3D>(mesh: T) {
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.castShadow = true;
  return mesh;
}

const clearingUniforms = (b: CardBounds, mask: Texture) => ({
  uClearMask: { value: mask },
  uClearRect: { value: clearing.uniforms.uClearRect },
  uClearMix: { value: clearing.uniforms.uClearMix },
  uBox: { value: new Vector4(b.x, b.y, b.width, b.height) },
});

function cardMaterial(
  map: Texture,
  mask: Texture,
  bounds: CardBounds,
  reach: number,
  shared: SharedUniforms,
  light: Light,
) {
  return new ShaderMaterial({
    vertexShader: TREE_VERTEX,
    fragmentShader: TREE_FRAGMENT,
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.lights),
      uMap: { value: map },
      uReach: { value: reach },
      uView: light.uView,
      uCard: { value: new Vector4(1, 0, 1, 0) },
      uToSun: light.uToSun,
      uDay: shared.uDay,
      uShade: shared.uShade,
      uHaze: shared.uHaze,
      ...clearingUniforms(bounds, mask),
    },
    lights: true,
    side: DoubleSide,
    depthFunc: LessDepth,
    transparent: true,
    premultipliedAlpha: true,
  });
}

const cardDepth = (map: Texture, light: Light) =>
  new ShaderMaterial({
    vertexShader: TREE_SHADOW_VERTEX,
    fragmentShader: TREE_SHADOW_FRAGMENT,
    uniforms: { uMap: { value: map }, uSunCard: light.uSunCard },
    side: DoubleSide,
  });

function update(batch: Batch, count: number, stride: number) {
  batch.count = count;
  batch.mesh.geometry.instanceCount = count;
  if (!count) return;
  batch.sites.clearUpdateRanges();
  batch.sites.addUpdateRange(0, count * stride);
  batch.sites.needsUpdate = true;
}

function disposeBatch({ mesh }: Batch) {
  mesh.geometry.dispose();
  mesh.material.dispose();
  mesh.customDepthMaterial?.dispose();
}

function createLight(): Light {
  return {
    uView: { value: new Vector4() },
    uToSun: { value: new Vector4() },
    uSunCard: { value: new Vector3() },
  };
}

type Env = {
  texture: (source: TextureSource) => Texture;
  shared: SharedUniforms;
  bounds: Sphere;
  light: Light;
  ids: number;
};

function buildGroup(env: Env, card: TreeCard): Group {
  const room = card.sites.length / CARD_STRIDE,
    { geometry, sites } = quad(card.bounds, CARD_STRIDE, room),
    map = env.texture(card.source),
    reach = cardReach(card.bounds) + SELF_CLEARANCE,
    material = cardMaterial(
      map,
      env.texture(clearingMaskSource),
      card.bounds,
      reach,
      env.shared,
      env.light,
    ),
    mesh = frozen(new Mesh(geometry, material));
  geometry.boundingSphere = env.bounds;
  mesh.customDepthMaterial = cardDepth(map, env.light);
  mesh.receiveShadow = true;
  mesh.castShadow = !card.level;
  return {
    id: ++env.ids,
    mesh,
    sites,
    count: 0,
    all: card.sites,
    bounds: card.bounds,
    level: card.level ?? 0,
  };
}

function buildCanopy(env: Env, data: Float32Array): Canopy {
  const unit = { x: -1, y: -1, width: 2, height: 2 },
    room = data.length / CANOPY_STRIDE,
    { geometry, sites } = quad(unit, CANOPY_STRIDE, room, CANOPY.levels),
    material = new ShaderMaterial({
      vertexShader: CANOPY_VERTEX,
      fragmentShader: CANOPY_FRAGMENT,
      side: DoubleSide,
    }),
    mesh = frozen(new Mesh(geometry, material));
  geometry.boundingSphere = env.bounds;
  mesh.customDepthMaterial = material;
  return { mesh, sites, count: 0, cells: canopyCells(data) };
}

function levelCards(groups: Group[], view: ArrayLike<number>, cab: boolean) {
  const elevation = cab
      ? BAKE_ELEVATIONS[BAKE_ELEVATIONS.length - 1]
      : Math.atan2(1, view[2]),
    shares = levelShares(elevation);
  for (const { mesh, level } of groups) {
    mesh.visible = !level || shares[level][1] > shares[level][0];
    (mesh.material.uniforms.uCard.value as Vector4).set(
      cardHeight(elevation, BAKE_ELEVATIONS[level]),
      shares[level][0],
      shares[level][1],
      cab ? 1 : 0,
    );
  }
}

function aimLight(light: Light, fit: ShadowFit, view: ArrayLike<number>) {
  const card = sunCard(fit.direction),
    { x, y, z } = fit.direction;
  light.uView.value.fromArray(view);
  light.uToSun.value.set(x, y, z, 0);
  light.uSunCard.value.set(card.x, card.y, card.rise);
  return card.rise;
}

function selectAll(
  groups: Group[],
  canopies: Canopy[],
  box: TreeBox,
  rise: number,
  cab: boolean,
) {
  const visible = cab ? { ...box, half: 880 } : box;
  for (const group of groups) {
    const count = selectCards(
      group.all,
      group.bounds,
      rise,
      cab && group.level ? visible : box,
      group.sites.array as Float32Array,
    );
    update(group, count, CARD_STRIDE);
  }
  for (const canopy of canopies) {
    const count = selectCanopy(
      canopy.cells,
      box,
      canopy.sites.array as Float32Array,
    );
    update(canopy, count, CANOPY_STRIDE);
  }
}

type Grove = {
  env: Env;
  pending: SceneryShadows;
  groups: Group[];
  canopies: Canopy[];
  shown: Object3D[];
  aimed: string;
};

function adopt({ env, pending, groups, canopies }: Grove) {
  if (!pending.cards.length && !pending.canopy.length) return false;
  for (const card of pending.cards.splice(0))
    groups.push(buildGroup(env, card));
  for (const data of pending.canopy.splice(0))
    canopies.push(buildCanopy(env, data));
  return true;
}

function aim(
  grove: Grove,
  fit: ShadowFit,
  key: string,
  view: ArrayLike<number>,
  shadows: boolean,
  cab: boolean,
) {
  const { groups, canopies, shown } = grove,
    rise = aimLight(grove.env.light, fit, view);
  if (adopt(grove)) grove.aimed = '';
  levelCards(groups, view, cab);
  if (key === grove.aimed) return;
  grove.aimed = key;
  const box = treeBox(fit);
  selectAll(groups, shadows ? canopies : [], box, rise, cab);
  shown.length = 1;
  for (const group of groups) if (group.count) shown.push(group.mesh);
}

function cast(
  { groups, canopies }: Grove,
  casters: Object3D[],
  seen: number[],
) {
  for (const group of groups) {
    if (!group.count || group.level) continue;
    casters.push(group.mesh);
    seen.push(-1 - group.id, group.count);
  }
  for (const canopy of canopies) {
    if (!canopy.count) continue;
    casters.push(canopy.mesh);
    seen.push(CANOPY_ID, canopy.count);
  }
}

const total = (batches: Batch[]) =>
  batches.reduce((sum, batch) => sum + batch.count, 0);

export function createTrees(
  texture: (source: TextureSource) => Texture,
  shared: SharedUniforms,
  bounds: Sphere,
  lead: Object3D,
) {
  const grove: Grove = {
    env: { texture, shared, bounds, light: createLight(), ids: 0 },
    pending: { cards: [], canopy: [] },
    groups: [],
    canopies: [],
    shown: [lead],
    aimed: '',
  };
  return treeControls(grove);
}

function treeControls(grove: Grove) {
  return {
    shown: grove.shown,
    pending: grove.pending,
    aim: (
      fit: ShadowFit,
      key: string,
      view: ArrayLike<number>,
      shadows: boolean,
      cab = false,
    ) => aim(grove, fit, key + '/' + shadows, view, shadows, cab),
    releaseCanopies() {
      for (const canopy of grove.canopies) {
        canopy.mesh.geometry.dispose();
        canopy.count = 0;
      }
    },
    cast: (casters: Object3D[], seen: number[]) => cast(grove, casters, seen),
    counts: () => ({
      treeGroups: grove.shown.length - 1,
      treeCards: total(grove.groups),
      canopies: total(grove.canopies),
    }),
    dispose: () => [...grove.groups, ...grove.canopies].forEach(disposeBatch),
  };
}
