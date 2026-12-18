import {
  Box3,
  Box3Helper,
  BufferGeometry,
  Color,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import type { PlacedPart, Vec3 } from '../../../rendering/modular/assembly';
import type { Bounds } from '../editor-geometry';
import { modelMaterial, outline, partMeshes } from './viewport-meshes';

export const COLORS = {
  selection: 0xd8a637,
  ghost: 0x3d6488,
  collision: 0xc8553d,
  anchor: 0x46683b,
  measure: 0x2f4f6d,
  rail: 0x6b7564,
};

const v = (p: Vec3) => new Vector3(p.x, p.y, p.z);
export function boxHelper(b: Bounds, color: number) {
  const helper = new Box3Helper(new Box3(v(b.min), v(b.max)), new Color(color));
  (helper.material as LineBasicMaterial).depthTest = false;
  helper.renderOrder = 12;
  return helper;
}

function selectionBox(mesh: Mesh) {
  const helper = new Box3Helper(
    new Box3().setFromObject(mesh),
    new Color(COLORS.selection),
  );
  (helper.material as LineBasicMaterial).depthTest = false;
  helper.renderOrder = 11;
  return helper;
}

export function selectionOverlay(model: Group, id: string | null) {
  const group = new Group();
  for (const mesh of model.children as Mesh[])
    if (id && mesh.userData.partId === id) {
      group.add(outline(mesh, COLORS.selection, true));
      group.add(selectionBox(mesh));
    }
  return group;
}

export function ghostOverlay(parts: PlacedPart[]) {
  const group = new Group();
  for (const mesh of partMeshes(parts, modelMaterial()))
    group.add(outline(mesh, COLORS.ghost, true));
  return group;
}

export function sideModel(parts: PlacedPart[], offset: number) {
  const group = new Group();
  partMeshes(parts, modelMaterial(0.85)).forEach((m) => group.add(m));
  group.position.y = offset;
  return group;
}

export type AnchorMarker = { id: string; at: Vec3 };
export function anchorMarkers(
  anchors: AnchorMarker[],
  selected: string | null,
) {
  const group = new Group();
  for (const a of anchors) {
    const active = a.id === selected;
    const material = new MeshBasicMaterial({
      color: active ? COLORS.selection : COLORS.anchor,
      depthTest: false,
      transparent: true,
    });
    const marker = new Mesh(
      new SphereGeometry(active ? 0.07 : 0.045, 12, 8),
      material,
    );
    marker.position.copy(v(a.at));
    marker.renderOrder = 20;
    marker.userData.anchorId = a.id;
    group.add(marker);
  }
  return group;
}

export function lineBetween(a: Vec3, b: Vec3, color: number) {
  const line = new Line(
    new BufferGeometry().setFromPoints([v(a), v(b)]),
    new LineBasicMaterial({ color, depthTest: false, transparent: true }),
  );
  line.renderOrder = 15;
  return line;
}

export function railLines(from: number, to: number) {
  const group = new Group();
  for (const y of [-0.7175, 0.7175])
    group.add(
      lineBetween({ x: from, y, z: 0 }, { x: to, y, z: 0 }, COLORS.rail),
    );
  return group;
}
