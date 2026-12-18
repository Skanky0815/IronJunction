import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import type { Camera, OrthographicCamera } from 'three';
import type { Bounds } from '../editor-geometry';
import type { Axis } from '../editor-edit';
import type { Handle } from '../editor-drag';
import type { ViewName } from './viewport-camera';

export type HandleInput = { bounds: Bounds; axes: Axis[] };
const FACE = 0xd8a637;
const BODY = 0x2f4f6d;
const HANDLE_PX = 10;

export function dragAxes(view: ViewName): Axis[] {
  if (view === 'left' || view === 'right') return ['x', 'z'];
  if (view === 'top' || view === 'bottom') return ['x', 'y'];
  return [];
}

export function dragNormal(view: ViewName) {
  const axes = dragAxes(view);
  if (!axes.length) return null;
  return axes.includes('z') ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1);
}

export const handleKey = (h: Handle) =>
  h.kind === 'face'
    ? `${h.axis}:${h.side}`
    : h.kind === 'anchor'
      ? `anchor:${h.id}`
      : 'body';

function marker(at: Vector3, handle: Handle, color: number) {
  const mesh = new Mesh(
    new BoxGeometry(1, 1, 1),
    new MeshBasicMaterial({ color, depthTest: false, transparent: true }),
  );
  mesh.position.copy(at);
  mesh.userData.at = at.clone();
  mesh.renderOrder = 30;
  mesh.userData.handle = handle;
  return mesh;
}

export function handleGroup(input: HandleInput | null) {
  const group = new Group();
  if (!input) return group;
  const { min, max } = input.bounds;
  const centre = new Vector3(
    (min.x + max.x) / 2,
    (min.y + max.y) / 2,
    (min.z + max.z) / 2,
  );
  group.add(marker(centre, { kind: 'body' }, BODY));
  for (const axis of input.axes)
    for (const side of [-1, 1] as const) {
      const at = centre.clone();
      at[axis] = side > 0 ? max[axis] : min[axis];
      group.add(marker(at, { kind: 'face', axis, side }, FACE));
    }
  return group;
}

export function worldPerPixel(camera: OrthographicCamera, height: number) {
  return (camera.top - camera.bottom) / camera.zoom / Math.max(1, height);
}

export function scaleHandles(group: Group, size: number) {
  const px = size * HANDLE_PX;
  group.traverse((o) => {
    const handle = o.userData.handle as Handle | undefined;
    if (!handle) return;
    o.scale.setScalar(px);
    o.position.copy(o.userData.at);
    if (handle.kind === 'face')
      o.position[handle.axis] += handle.side * px * 0.9;
  });
}

export function handleScreen(
  group: Group,
  camera: Camera,
  w: number,
  h: number,
) {
  const result: Record<string, [number, number]> = {};
  group.traverse((o) => {
    if (!o.userData.handle) return;
    const p = o.getWorldPosition(new Vector3()).project(camera);
    const x = Math.round(((p.x + 1) / 2) * w);
    result[handleKey(o.userData.handle)] = [x, Math.round(((1 - p.y) / 2) * h)];
  });
  return result;
}
