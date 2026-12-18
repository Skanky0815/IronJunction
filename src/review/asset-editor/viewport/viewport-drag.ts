import { Plane, Raycaster, Vector2, Vector3 } from 'three';
import type { Camera, Object3D } from 'three';
import type { Vec3 } from '../../../rendering/modular/assembly';
import type { Handle } from '../editor-drag';

export type DragEvent = {
  phase: 'start' | 'move' | 'end' | 'cancel';
  handle: Handle;
  delta: Vec3;
  alt: boolean;
};
export type DragTargets = {
  handles: Object3D[];
  anchors: Object3D[];
  body: Object3D[];
  normal: Vector3 | null;
};
type Active = { handle: Handle; plane: Plane; start: Vector3; id: number };

const raycaster = new Raycaster();
function rayAt(dom: HTMLElement, camera: Camera, e: PointerEvent) {
  const r = dom.getBoundingClientRect();
  const ndc = new Vector2(
    ((e.clientX - r.left) / r.width) * 2 - 1,
    -((e.clientY - r.top) / r.height) * 2 + 1,
  );
  raycaster.setFromCamera(ndc, camera);
  return raycaster.ray;
}

function grab(t: DragTargets): { handle: Handle; point: Vector3 } | null {
  const handle = raycaster.intersectObjects(t.handles, true)[0];
  if (handle)
    return { handle: handle.object.userData.handle, point: handle.point };
  const anchor = raycaster.intersectObjects(t.anchors, true)[0];
  if (anchor)
    return {
      handle: { kind: 'anchor', id: anchor.object.userData.anchorId },
      point: anchor.point,
    };
  const body = raycaster.intersectObjects(t.body, false)[0];
  return body ? { handle: { kind: 'body' }, point: body.point } : null;
}

export class DragController {
  private active: Active | null = null;
  private stops: (() => void)[] = [];

  constructor(
    private dom: HTMLElement,
    private camera: Camera,
    private targets: () => DragTargets,
    private onDrag: (e: DragEvent) => void,
  ) {
    this.listen('pointerdown', this.down, true);
    this.listen('pointermove', this.move);
    this.listen('pointerup', (e) => this.finish('end', e));
    this.listen('pointercancel', (e) => this.finish('cancel', e));
  }

  private listen(type: string, fn: (e: PointerEvent) => void, capture = false) {
    const handler = fn as EventListener;
    this.dom.addEventListener(type, handler, { capture });
    this.stops.push(() =>
      this.dom.removeEventListener(type, handler, { capture }),
    );
  }

  private delta(e: PointerEvent) {
    const ray = rayAt(this.dom, this.camera, e);
    const at = ray.intersectPlane(this.active!.plane, new Vector3());
    const d = at ? at.sub(this.active!.start) : new Vector3();
    return { x: d.x, y: d.y, z: d.z };
  }

  private emit(phase: DragEvent['phase'], e: PointerEvent) {
    const handle = this.active!.handle;
    this.onDrag({ phase, handle, delta: this.delta(e), alt: e.altKey });
  }

  private down = (e: PointerEvent) => {
    const t = this.targets();
    if (!t.normal || e.button !== 0) return;
    rayAt(this.dom, this.camera, e);
    const hit = grab(t);
    if (!hit) return;
    e.stopImmediatePropagation();
    this.dom.setPointerCapture?.(e.pointerId);
    const plane = new Plane().setFromNormalAndCoplanarPoint(
      t.normal,
      hit.point,
    );
    this.active = {
      handle: hit.handle,
      plane,
      start: hit.point.clone(),
      id: e.pointerId,
    };
    this.emit('start', e);
  };

  private move = (e: PointerEvent) => {
    if (this.active && e.pointerId === this.active.id) this.emit('move', e);
  };

  private finish(phase: 'end' | 'cancel', e: PointerEvent) {
    if (!this.active || e.pointerId !== this.active.id) return;
    this.emit(phase, e);
    this.active = null;
  }

  dispose() {
    this.stops.forEach((stop) => stop());
  }
}
