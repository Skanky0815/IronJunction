import { Mesh, type Container, type Geometry, type Shader } from 'pixi.js';
export function releaseHrmzResources<T extends Container>(object: T): T {
  const geometries = new Set<Geometry>(),
    shaders = new Set<Shader>();
  collect(object, geometries, shaders);
  object.once('destroyed', () => {
    for (const geometry of geometries) geometry.destroy(true);
    for (const shader of shaders) shader.destroy(false);
  });
  return object;
}
function collect(
  object: Container,
  geometries: Set<Geometry>,
  shaders: Set<Shader>,
) {
  if (object instanceof Mesh) {
    geometries.add(object.geometry);
    if (object.shader) shaders.add(object.shader);
  }
  for (const child of object.children) collect(child, geometries, shaders);
}
