import { BufferImageSource } from '../scene';
import type { TextureSource } from '../scene';
import type { ModelLayer } from '../model-layer';
import type { MaterialPalette } from '../coal-materials';
import type { PlacedPart } from '../modular/assembly';
import { assemblyFaces } from '../modular/mesh';
import { POSE_FLOATS, restPose, writePose } from '../modular/shape-pose';
import type { RestPose } from '../modular/shape-pose';
import type { GpuFace } from './gpu-faces';
import type { createGpuModel } from './gpu-model';
import { gpuTarget } from './gpu-routing';
import { POSE_COLUMNS } from './gpu-shader';

type Model = Pick<
  ReturnType<typeof createGpuModel>,
  'setFaces' | 'version' | 'releasePose'
>;
export type PoseTable = {
  count: number;
  data: Float32Array;
  bounds: Float32Array;
  source: TextureSource;
  version: number;
};
export type PoseOptions = { bias?: number; ordered?: boolean; unlit?: boolean };

const tables = new WeakMap<TextureSource, PoseTable>();
const counters = { rebuilds: 0, poses: 0 };
let published = '';

let supported: boolean | null = null;

function floatTextures() {
  if (typeof document === 'undefined') return true;
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}

export function posesEnabled() {
  if (typeof window === 'undefined') return true;
  supported ??=
    new URLSearchParams(window.location.search).get('gelenke') !== 'aus' &&
    floatTextures();
  return supported;
}

export function publishPoseStats(element: HTMLElement) {
  const key = `${counters.rebuilds}/${counters.poses}`;
  if (key === published) return;
  published = key;
  element.dataset.poseStats = JSON.stringify(counters);
}

export const poseTableOf = (source: TextureSource) => tables.get(source);
export const poseCounters = () => counters;

export function createPoseTable(count: number): PoseTable {
  const rows = Math.max(1, Math.ceil(count / POSE_COLUMNS)),
    data = new Float32Array(rows * POSE_COLUMNS * POSE_FLOATS),
    source = new BufferImageSource({
      resource: data,
      width: POSE_COLUMNS * 3,
      height: rows,
      format: 'rgba32float',
      alphaMode: 'no-premultiply-alpha',
      scaleMode: 'nearest',
      autoGenerateMipmaps: false,
    }),
    table = { count, data, bounds: new Float32Array(4), source, version: 0 };
  tables.set(source, table);
  return table;
}

export function posedFaces(
  rest: RestPose,
  { bias, ordered, unlit }: PoseOptions = {},
): GpuFace[] {
  const faces = rest.shapes.flatMap(({ part, shape, bone }) =>
    assemblyFaces([{ ...part, shapes: [shape] }]).map((face): GpuFace => ({
      ...face,
      bone,
      ...(bias !== undefined && { bias }),
      ...(unlit && { unlit }),
    })),
  );
  return ordered
    ? faces
    : faces.sort(
        (a, b) => Number(b.underlay) - Number(a.underlay) || a.depth - b.depth,
      );
}

function posedBuilder(model: Model, options: PoseOptions) {
  const state = {
    rest: null as RestPose | null,
    table: null as PoseTable | null,
    built: -1,
  };
  const destroy = () => {
    if (!state.table) return;
    model.releasePose(state.table.source);
    state.table.source.destroy();
    state.table = null;
  };
  const build = (palette?: MaterialPalette) => {
    const rest = state.rest!;
    if (state.table?.count !== rest.bones) {
      destroy();
      state.table = createPoseTable(rest.bones);
    }
    model.setFaces(posedFaces(rest, options), palette, state.table.source);
    state.built = model.version();
    counters.rebuilds++;
  };
  const write = (parts: PlacedPart[]) =>
    !!state.rest &&
    !!state.table &&
    state.built === model.version() &&
    writePose(state.rest, parts, state.table.data, state.table.bounds);
  return { state, build, write, destroy };
}

export function createPosedModel(model: Model, options: PoseOptions = {}) {
  const { state, build, write, destroy } = posedBuilder(model, options);
  return {
    pose(parts: PlacedPart[], palette?: MaterialPalette) {
      let result = write(parts);
      if (result === 'regroup') {
        build(palette);
        result = write(parts);
      }
      if (result !== 'posed') {
        state.rest = restPose(parts);
        build(palette);
        write(parts);
      } else counters.poses++;
      state.table!.version++;
      state.table!.source.update();
    },
    destroy,
  };
}

const posed = new WeakMap<ModelLayer, ReturnType<typeof createPosedModel>>();
const painted = new WeakSet<ModelLayer>();

export function poseAssembly(
  g: ModelLayer,
  parts: PlacedPart[],
  materials: MaterialPalette,
  options: PoseOptions = {},
) {
  const model = gpuTarget(g, materials);
  if (!model || !posesEnabled()) return false;
  let known = posed.get(g);
  if (!known) {
    known = createPosedModel(model, options);
    posed.set(g, known);
    g.once('destroyed', known.destroy);
  }
  known.pose(parts, materials);
  return true;
}

export function poseRepeated(
  g: ModelLayer,
  parts: PlacedPart[],
  materials: MaterialPalette,
  options: PoseOptions = {},
) {
  if (posed.has(g) || painted.has(g))
    return poseAssembly(g, parts, materials, options);
  painted.add(g);
  return false;
}
