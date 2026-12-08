import {
  CustomBlending,
  DoubleSide,
  NotEqualStencilFunc,
  OneFactor,
  ReplaceStencilOp,
  ShaderMaterial,
} from 'three';
import type { WebGLRenderer } from 'three';
import {
  FIELD_FLOATS,
  fieldArea,
  fieldSize,
  packLamp,
  packPanes,
} from '../lights/light-field';
import type { LightSet } from '../lights/light-sources';
import { lightSetOf } from '../lights/world-lights';
import {
  GROUND_LIGHT_FRAGMENT,
  GROUND_LIGHT_VERTEX,
} from '../lights/light-shader';
import { createLightField, fieldSupported } from './three-light-field';
import type { SharedUniforms } from './three-materials';
import type { Live } from './three-models';

const NIGHT_LIMIT = 0.004;
type Fit = { center: { x: number; y: number }; half: number };
type Night = ArrayLike<number>;
type Cached = { matrix: Float32Array; moves: number; data: Float32Array };

function groundMaterial(shared: SharedUniforms) {
  return new ShaderMaterial({
    vertexShader: GROUND_LIGHT_VERTEX,
    fragmentShader: GROUND_LIGHT_FRAGMENT,
    uniforms: {
      uLightTone: shared.uLightTone,
      uLightAim: shared.uLightAim,
      uLightArea: shared.uLightArea,
    },
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    depthWrite: false,
    side: DoubleSide,
    stencilWrite: true,
    stencilRef: 2,
    stencilFunc: NotEqualStencilFunc,
    stencilZPass: ReplaceStencilOp,
  });
}

const worlds = new WeakMap<Live, Cached>();
const STILL = 0.002;

function still(a: ArrayLike<number>, b: ArrayLike<number>) {
  for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > STILL) return false;
  return true;
}

function panesOf(live: Live) {
  const { elements } = live.mesh.matrixWorld,
    known = worlds.get(live);
  if (known && still(known.matrix, elements)) return known;
  const cached = {
    matrix: Float32Array.from(elements),
    moves: (known?.moves ?? 0) + 1,
    data: packPanes(live.entry.panes!, elements, live.place.uPlace),
  };
  worlds.set(live, cached);
  return cached;
}

function collect(set: LightSet, lives: Live[]) {
  const chunks: Float32Array[] = [],
    lamps = [...set.fixed, ...set.moving()];
  let mark = set.version(),
    panes = 0;
  for (const live of lives) {
    if (!live.entry.panes?.length) continue;
    const { data, moves } = panesOf(live);
    chunks.push(data);
    panes += data.length / FIELD_FLOATS;
    mark = (mark * 31 + live.id * 131 + moves) % 2147483647;
  }
  return { lamps, chunks, count: lamps.length + panes, mark };
}
type Found = ReturnType<typeof collect>;

function write(out: Float32Array, { lamps, chunks }: Found) {
  let at = 0;
  for (const lamp of lamps) {
    packLamp(out, at, lamp);
    at += FIELD_FLOATS;
  }
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
}

function createField(shared: SharedUniforms, set: LightSet, size: number) {
  const field = createLightField(size, shared.uNight),
    stats = { lights: 0, fieldDrawn: false };
  let loaded = '',
    drawn = '';
  shared.uLightTone.value = field.target.textures[0];
  shared.uLightAim.value = field.target.textures[1];
  const load = (lives: Live[]) => {
    const found = collect(set, lives),
      key = `${found.count}/${found.mark}`;
    stats.lights = found.count;
    if (key !== loaded) {
      write(field.records(found.count), found);
      field.load(found.count);
    }
    return (loaded = key);
  };
  const prepare = (lives: Live[], fit: Fit, night: Night) => {
    const area = fieldArea(fit.center, fit.half, field.size);
    shared.uLightArea.value.set(area.x, area.y, 1 / area.span, night[1]);
    stats.fieldDrawn = false;
    if (night[1] <= NIGHT_LIMIT) return false;
    const key = `${load(lives)}/${area.x}/${area.y}/${area.span}/${night[0]}/${night[2]}`;
    if (key === drawn) return false;
    drawn = key;
    field.aim(area);
    return (stats.fieldDrawn = true);
  };
  return { field, stats, prepare };
}

export function createLighting(
  three: WebGLRenderer,
  shared: SharedUniforms,
  world: object,
  pixelRatio: number,
) {
  if (!fieldSupported(three)) return null;
  const size = fieldSize(pixelRatio),
    { field, stats, prepare } = createField(shared, lightSetOf(world), size),
    ground = groundMaterial(shared);
  return {
    field,
    ground,
    stats,
    prepare,
    active: () => shared.uLightArea.value.w > NIGHT_LIMIT,
    dispose() {
      field.dispose();
      ground.dispose();
    },
  };
}
export type Lighting = NonNullable<ReturnType<typeof createLighting>>;
