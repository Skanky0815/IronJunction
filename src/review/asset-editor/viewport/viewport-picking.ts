import { Raycaster, Vector2 } from 'three';
import type { Camera, Object3D } from 'three';
import type { Vec3 } from '../../../rendering/modular/assembly';

export type PickEvent =
  | { kind: 'part'; id: string; alt: boolean }
  | { kind: 'anchor'; id: string }
  | { kind: 'template'; point: Vec3 }
  | { kind: 'none' };
export type PickLayers = {
  anchors: Object3D;
  model: Object3D;
  template: Object3D | null;
  templateMode: boolean;
};

const raycaster = new Raycaster();
export function pickAt(
  dom: HTMLElement,
  camera: Camera,
  event: { clientX: number; clientY: number; altKey: boolean },
  layers: PickLayers,
): PickEvent {
  const rect = dom.getBoundingClientRect();
  const ndc = new Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  );
  raycaster.setFromCamera(ndc, camera);
  if (layers.templateMode && layers.template) {
    const hit = raycaster.intersectObject(layers.template)[0];
    return hit
      ? {
          kind: 'template',
          point: { x: hit.point.x, y: hit.point.y, z: hit.point.z },
        }
      : { kind: 'none' };
  }
  const anchor = raycaster.intersectObjects(layers.anchors.children)[0];
  if (anchor) return { kind: 'anchor', id: anchor.object.userData.anchorId };
  const part = raycaster.intersectObjects(layers.model.children)[0];
  return part
    ? { kind: 'part', id: part.object.userData.partId, alt: event.altKey }
    : { kind: 'none' };
}

export function clickListener(
  dom: HTMLElement,
  onClick: (e: PointerEvent) => void,
) {
  let start: { x: number; y: number } | null = null;
  const down = (e: PointerEvent) => (start = { x: e.clientX, y: e.clientY });
  const up = (e: PointerEvent) => {
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 4)
      onClick(e);
    start = null;
  };
  dom.addEventListener('pointerdown', down);
  dom.addEventListener('pointerup', up);
  return () => {
    dom.removeEventListener('pointerdown', down);
    dom.removeEventListener('pointerup', up);
  };
}
