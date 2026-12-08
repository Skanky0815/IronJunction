import {
  Container,
  Geometry,
  Mesh,
  Shader,
  State,
  Texture,
  UniformGroup,
} from 'pixi.js';
import { view } from '../gpu/gpu-model';
import { DEFAULT_LOOK } from './terrain-mesh';
import { TERRAIN_FALLBACK, TERRAIN_TILE_METERS } from './terrain-materials';
import type { TerrainTextures } from './terrain-materials';
import {
  RIVER_BANK_FRAGMENT,
  RIVER_VERTEX,
  RIVER_WATER_FRAGMENT,
} from './river-shader';
import { RIVER, riverOuter, riverProfile, riverSamples } from './river-layout';
import { addShadowReceiver } from '../three/model-engine';
import type { RiverSample } from './river-layout';

const WATER_OVERLAP = 0.8;
const WET_WIDTH = 2.8;

function bankOffsets() {
  const e = RIVER.waterHalf,
    top = e + RIVER.bank,
    half = [0, 4, e - 3, e - 1.5, e, e + RIVER.bank / 2, top];
  half.push(top + RIVER.shore / 2, riverOuter);
  return [
    ...half
      .slice(1)
      .reverse()
      .map((v) => -v),
    ...half,
  ];
}

function ribbon(
  samples: RiverSample[],
  offsets: number[],
  height: (o: number) => number,
) {
  const n = samples.length * offsets.length,
    position = new Float32Array(n * 3),
    edge = new Float32Array(n),
    flow = new Float32Array(n * 2);
  samples.forEach((s, i) =>
    offsets.forEach((o, j) => {
      const k = i * offsets.length + j;
      position.set([s.x + s.nx * o, s.y + s.ny * o, height(o)], k * 3);
      edge[k] = Math.abs(o) - RIVER.waterHalf;
      flow.set([s.ny, -s.nx], k * 2);
    }),
  );
  return new Geometry({
    attributes: {
      aPosition: { buffer: position, format: 'float32x3' },
      aEdge: { buffer: edge, format: 'float32' },
      aFlow: { buffer: flow, format: 'float32x2' },
    },
    indexBuffer: gridIndex(samples.length, offsets.length),
  });
}

function gridIndex(rows: number, columns: number) {
  const index = new Uint32Array((rows - 1) * (columns - 1) * 6);
  let n = 0;
  for (let i = 0; i < rows - 1; i++)
    for (let j = 0; j < columns - 1; j++) {
      const a = i * columns + j,
        b = a + columns;
      index.set([a, a + 1, b + 1, a, b + 1, b], n);
      n += 6;
    }
  return index;
}

const vec = (...v: number[]) => new Float32Array(v);
const rgb = (c: number) =>
  vec(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);

function riverLook() {
  return new UniformGroup({
    uLook: {
      value: vec(
        TERRAIN_TILE_METERS,
        DEFAULT_LOOK.edgeScale,
        DEFAULT_LOOK.edgeStrength,
        DEFAULT_LOOK.exposure,
      ),
      type: 'vec4<f32>',
    },
    uShore: {
      value: vec(
        WET_WIDTH,
        RIVER.bank + RIVER.shore * 0.25,
        RIVER.bank + RIVER.shore,
        0,
      ),
      type: 'vec4<f32>',
    },
    uMeadowTint: { value: rgb(0xffffff), type: 'vec3<f32>' },
    uMudTint: { value: rgb(0xffffff), type: 'vec3<f32>' },
  });
}

function bankShader(textures: TerrainTextures) {
  const look = riverLook(),
    meadow = textures.meadow,
    mud = textures.mud;
  if (!meadow) look.uniforms.uMeadowTint = rgb(TERRAIN_FALLBACK.meadow);
  if (!mud) look.uniforms.uMudTint = rgb(TERRAIN_FALLBACK.mud);
  return Shader.from({
    gl: { vertex: RIVER_VERTEX, fragment: RIVER_BANK_FRAGMENT },
    resources: {
      view,
      look,
      uMeadow: (meadow ?? Texture.WHITE).source,
      uMud: (mud ?? Texture.WHITE).source,
    },
  });
}

function depthMesh(
  geometry: Geometry,
  shader: Shader,
  write: boolean,
  label: string,
) {
  const mesh = new Mesh({ geometry, shader, label });
  mesh.state = State.for2d();
  mesh.state.depthTest = true;
  mesh.state.depthMask = write;
  mesh.eventMode = 'none';
  return mesh;
}

export function riverBankGeometry(samples: RiverSample[]) {
  const offsets = bankOffsets(),
    geometry = ribbon(samples, offsets, riverProfile);
  addShadowReceiver({
    position: geometry.getBuffer('aPosition').data as Float32Array,
    columns: offsets.length,
    rows: samples.length,
    curved: true,
  });
  return geometry;
}

export function createRiver(
  textures: TerrainTextures,
  samples: RiverSample[] = riverSamples(),
) {
  const root = new Container({ label: 'river', eventMode: 'none' }),
    w = RIVER.waterHalf + WATER_OVERLAP,
    water = Shader.from({
      gl: { vertex: RIVER_VERTEX, fragment: RIVER_WATER_FRAGMENT },
      resources: { view, look: riverLook() },
    });
  root.addChild(
    depthMesh(
      riverBankGeometry(samples),
      bankShader(textures),
      true,
      'river-bank',
    ),
    depthMesh(
      ribbon(samples, [-w, -w / 2, 0, w / 2, w], () => RIVER.water),
      water,
      false,
      'river-water',
    ),
  );
  return root;
}
