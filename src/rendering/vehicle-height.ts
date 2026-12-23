import { Mesh, UniformGroup } from './scene';
import type { Container } from './scene';
import { heightOffset } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';

const original = new WeakMap<UniformGroup, number>();

export function setVehicleHeight(root: Container, height: number, pitch = 0) {
  if (root instanceof Mesh) {
    const group = root.shader?.resources.place;
    if (
      group instanceof UniformGroup &&
      typeof group.uniforms.uLift === 'number'
    ) {
      const base = original.get(group) ?? group.uniforms.uLift;
      original.set(group, base);
      if (
        group.uniforms.uLift !== base + height ||
        group.uniforms.uPitch !== pitch
      ) {
        group.uniforms.uPitch = pitch;
        group.uniforms.uLift = base + height;
        group.update();
      }
    }
  }
  if (root.label?.endsWith('selection')) {
    const offset = heightOffset(RAIL_LEVEL + height);
    root.position.set(offset.x, offset.y);
  }
  for (const child of root.children) setVehicleHeight(child, height, pitch);
}
