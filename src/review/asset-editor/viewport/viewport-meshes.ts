import {
  BufferGeometry,
  Color,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
} from 'three';
import type { PlacedPart } from '../../../rendering/modular/assembly';
import { assemblyFaces } from '../../../rendering/modular/mesh';
import { triangulate } from '../../../rendering/gpu/gpu-faces';

const scratch = new Color();
export function partGeometry(part: PlacedPart) {
  const position: number[] = [],
    normal: number[] = [],
    color: number[] = [];
  for (const face of assemblyFaces([part])) {
    scratch.setHex(face.color);
    for (const i of triangulate(face)) {
      const p = face.points[i];
      position.push(p.x, p.y, p.z);
      normal.push(face.normal.x, face.normal.y, face.normal.z);
      color.push(scratch.r, scratch.g, scratch.b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(color, 3));
  return geometry;
}

export function modelMaterial(opacity = 1) {
  return new MeshLambertMaterial({
    vertexColors: true,
    side: DoubleSide,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
}

export function partMeshes(parts: PlacedPart[], material: MeshLambertMaterial) {
  return parts
    .filter((p) => p.shapes.length)
    .map((part) => {
      const mesh = new Mesh(partGeometry(part), material);
      mesh.userData.partId = part.id;
      return mesh;
    });
}

export function outline(mesh: Mesh, color: number, onTop = false) {
  const lines = new LineSegments(
    new EdgesGeometry(mesh.geometry, 25),
    new LineBasicMaterial({ color, depthTest: !onTop, transparent: onTop }),
  );
  lines.renderOrder = onTop ? 10 : 1;
  return lines;
}

export function disposeTree(root: { children: unknown[] }) {
  for (const child of root.children as {
    geometry?: { dispose(): void };
    material?: { dispose(): void } | { dispose(): void }[];
    children: unknown[];
  }[]) {
    disposeTree(child);
    child.geometry?.dispose();
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];
    materials.forEach((m) => m?.dispose());
  }
  (root as { clear?: () => void }).clear?.();
}
