import { attachT3Drive } from './t3-drive-animation';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { point, placeAssembly, transform } from './modular/assembly';
import { t3Wheel } from './t3-wheel';
import { coachLayer } from './compartment-coach-paint';
import { t3WheelPlanes } from './t3-wheel-planes';

export function createT3Wheel(
  materials: MaterialPalette,
  angle: number,
  weighted: boolean,
) {
  const components = t3Wheel(1, Math.cos(angle) >= 0 ? 1 : -1)
    .filter((p) => weighted || !p.id.endsWith(':counterweight'))
    .map((p) => ({ ...p, origin: point() }));
  const parts = placeAssembly(
    {
      id: 't3',
      parts: [{ id: 't3', origin: point(), shapes: [] }, ...components],
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
  const object = new Container();
  const body = coachLayer(
    parts,
    { ...materials, locomotivePaint: materials.iron },
    true,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  attachT3Drive(object, body, parts, materials, angle, true, weighted);
  return object;
}
