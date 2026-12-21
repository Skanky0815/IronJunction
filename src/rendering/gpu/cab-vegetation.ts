import { Box3, Vector3, Matrix3, Matrix4, Frustum } from 'three';
import type { InstancedBufferGeometry, BufferAttribute } from 'three';
import type { Geometry } from '../scene/mesh';
import { BAKE_ELEVATIONS } from '../vegetation-orientation';

const CELL = 128;
const RISE = Math.tan(BAKE_ELEVATIONS[BAKE_ELEVATIONS.length - 1]);
type Cell = { box: Box3; sites: number[]; shown: boolean };
export const cabSites = new WeakMap<Geometry, Float32Array>();

export function vegetationCells(data: Float32Array, corners: Float32Array) {
  const cells = new Map<string, Cell>(),
    point = new Vector3();
  const width = Math.max(Math.abs(corners[0]), Math.abs(corners[2]));
  const height = Math.max(Math.abs(corners[1]), Math.abs(corners[5])) * RISE;
  for (let i = 0; i < data.length; i += 3) {
    const x = data[i],
      y = data[i + 1],
      scale = Math.abs(data[i + 2]);
    const key = Math.floor(x / CELL) + '/' + Math.floor(y / CELL);
    let cell = cells.get(key);
    if (!cell) {
      cell = { box: new Box3(), sites: [], shown: false };
      cells.set(key, cell);
    }
    const w = width * scale,
      h = height * scale;
    cell.box.expandByPoint(point.set(x - w, y - w, -h));
    cell.box.expandByPoint(point.set(x + w, y + w, h));
    cell.sites.push(i);
  }
  return [...cells.values()];
}

function visibilityChanged(cells: Cell[], frustum: Frustum) {
  let changed = false;
  for (const cell of cells) {
    const visible = frustum.intersectsBox(cell.box);
    if (cell.shown !== visible) changed = true;
    cell.shown = visible;
  }
  return changed;
}

function pack(cells: Cell[], data: Float32Array, out: Float32Array) {
  let n = 0;
  for (const cell of cells) {
    if (!cell.shown) continue;
    for (const i of cell.sites) {
      out[n++] = data[i];
      out[n++] = data[i + 1];
      out[n++] = data[i + 2];
    }
  }
  return n;
}

function upload(
  mesh: InstancedBufferGeometry,
  data: Float32Array,
  length: number,
) {
  mesh.instanceCount = length / 3;
  if (!length) return;
  const attr = mesh.getAttribute('aSite') as BufferAttribute;
  attr.array = data;
  attr.clearUpdateRanges();
  attr.addUpdateRange(0, length);
  attr.needsUpdate = true;
}

export function cabVegetation(source: Geometry, mesh: InstancedBufferGeometry) {
  const data = cabSites.get(source);
  if (!data) return;
  const corners = source.getBuffer('aCorner').data as Float32Array;
  let active = false,
    revision = -1;
  let cells: Cell[] | undefined, out: Float32Array | undefined;
  return (frustum: Frustum | null, version: number) => {
    if (revision === version) return;
    revision = version;
    if (!frustum) {
      if (active) upload(mesh, data, data.length);
      active = false;
      return;
    }
    cells ??= vegetationCells(data, corners);
    if (!visibilityChanged(cells, frustum) && active) return;
    active = true;
    out ??= new Float32Array(data.length);
    upload(mesh, out, pack(cells, data, out));
  };
}

function mapRise(source: Geometry) {
  const corners = source.getBuffer('aCorner').data as Float32Array;
  const data = cabSites.get(source)!;
  let scale = 0;
  for (let i = 2; i < data.length; i += 3)
    scale = Math.max(scale, Math.abs(data[i]));
  return scale * Math.max(Math.abs(corners[1]), Math.abs(corners[5]));
}
type MapProjection = {
  projection: Matrix3;
  stage: Matrix3;
  frustum: Frustum | null;
  revision: number;
};
export function vegetationView(
  source: Geometry,
  mesh: InstancedBufferGeometry,
  frame: MapProjection,
  local: Matrix3,
  card: Float32Array,
) {
  const select = cabVegetation(source, mesh);
  if (!select) return;
  const m = new Matrix3(),
    previous = new Matrix3(),
    clip = new Frustum(),
    projection = new Matrix4();
  let height = -1,
    version = -1;
  const rise = mapRise(source);
  return () => {
    if (frame.frustum) {
      select(frame.frustum, frame.revision);
      height = -1;
      return;
    }
    m.multiplyMatrices(frame.projection, frame.stage).multiply(local);
    if (height === card[0] && previous.equals(m)) return;
    previous.copy(m);
    height = card[0];
    mapClip(clip, projection, m, rise * Math.abs(height));
    select(clip, --version);
  };
}

function mapClip(clip: Frustum, projection: Matrix4, m: Matrix3, pad: number) {
  const [a, b, , c, d, , tx, ty] = m.elements;
  const w = 1 + pad * Math.hypot(a, c),
    h = 1 + pad * Math.hypot(b, d);
  clip.setFromProjectionMatrix(
    projection.set(
      a / w,
      c / w,
      0,
      tx / w,
      b / h,
      d / h,
      0,
      ty / h,
      0,
      0,
      0.0001,
      0,
      0,
      0,
      0,
      1,
    ),
  );
}
