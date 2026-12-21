import { UniformGroup } from '../scene';
import type { Container } from '../scene';
import {
  BAKE_ELEVATIONS,
  cardHeight,
  levelShares,
} from '../vegetation-orientation';

export const cardLevels = BAKE_ELEVATIONS.map(
  () =>
    new UniformGroup({
      uCard: { value: new Float32Array([1, 0, 1, 0]), type: 'vec4<f32>' },
    }),
);

const levelMeshes = BAKE_ELEVATIONS.map(() => new Set<Container>());
let shown = BAKE_ELEVATIONS.map(() => true);

export function addLevelMesh(mesh: Container, level: number) {
  levelMeshes[level].add(mesh);
  mesh.renderable = shown[level];
  mesh.once('destroyed', () => levelMeshes[level].delete(mesh));
}

let driving = false;
export function setCabCards(active: boolean, elevation: number) {
  driving = active;
  setCardLevels(elevation);
}
export function setCardLevels(elevation: number) {
  if (driving) elevation = BAKE_ELEVATIONS[BAKE_ELEVATIONS.length - 1];
  const shares = levelShares(elevation);
  shown = shares.map(([lo, hi]) => hi > lo);
  levelMeshes.forEach((meshes, level) => {
    for (const mesh of meshes) mesh.renderable = shown[level];
  });
  cardLevels.forEach((group, level) => {
    (group.uniforms.uCard as Float32Array).set([
      cardHeight(elevation, BAKE_ELEVATIONS[level]),
      ...shares[level],
      0,
    ]);
    group.update();
  });
}
