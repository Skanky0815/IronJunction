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
  reaches,
} from '../lights/light-field';
import type { FieldArea } from '../lights/light-field';
import { LIGHT_LOOKS, WINDOW_LIGHT } from '../lights/light-sources';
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
type Cached = { version: number; data: Float32Array };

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

function panesOf(live: Live) {
  let cached = worlds.get(live);
  if (cached?.version !== live.version) {
    const { elements } = live.mesh.matrixWorld;
    cached = {
      version: live.version,
      data: packPanes(live.entry.panes!, elements, live.place.uPlace),
    };
    worlds.set(live, cached);
  }
  return cached.data;
}

function near(area: FieldArea, live: Live) {
  const { center, radius } = live.sphere;
  return reaches(area, center.x, center.y, radius + WINDOW_LIGHT.reach);
}

function collect(set: LightSet, lives: Live[], area: FieldArea) {
  const chunks: Float32Array[] = [],
    lamps = [...set.fixed, ...set.moving()].filter((s) =>
      reaches(area, s.x, s.y, LIGHT_LOOKS[s.tone].reach),
    );
  let mark = 0,
    panes = 0;
  for (const live of lives) {
    if (!live.entry.panes?.length || !near(area, live)) continue;
    const chunk = panesOf(live);
    chunks.push(chunk);
    panes += chunk.length / FIELD_FLOATS;
    mark = (mark * 31 + live.id * 131 + live.version) % 2147483647;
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
  let drawn = '';
  shared.uLightTone.value = field.target.textures[0];
  shared.uLightAim.value = field.target.textures[1];
  const prepare = (lives: Live[], fit: Fit, night: Night) => {
    const area = fieldArea(fit.center, fit.half, field.size);
    shared.uLightArea.value.set(area.x, area.y, 1 / area.span, night[1]);
    stats.fieldDrawn = false;
    if (night[1] <= NIGHT_LIMIT) return false;
    const found = collect(set, lives, area),
      key = `${area.x}/${area.y}/${area.span}/${set.version()}/${found.count}/${found.mark}/${night[0]}/${night[2]}`;
    stats.lights = found.count;
    if (key === drawn) return false;
    drawn = key;
    write(field.records(found.count), found);
    field.load(found.count, area);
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
