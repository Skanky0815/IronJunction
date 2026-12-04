import { Container, Graphics, Text, Matrix } from 'pixi.js';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { point, project, transform } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import {
  placedStationParts,
  stationModules,
  STATION_MODULES,
} from './station-model';
import type { StationVariant, StationOptions } from './station-model';

const opening = (p: PlacedPart) => p.id.includes(':opening:');
const roof = (p: PlacedPart) => p.id.endsWith(':roof');
export function createStationBuilding(
  variant: StationVariant,
  materials: MaterialPalette,
  angle = 0,
  origin = point(),
  options: StationOptions = {},
) {
  const object = new Container();
  const parts = placedStationParts(variant, origin, angle, options);
  const layers = [
    parts.filter((p) => !opening(p) && !roof(p)),
    parts.filter((p) => opening(p) && Math.cos(p.angle) > 1e-6),
    parts.filter(roof),
  ];
  for (const [index, layer] of layers.entries()) {
    const g = new Graphics();
    if (index === 1) paintAssemblyInOrder(g, layer, materials);
    else paintAssemblyParts(g, layer, true, materials, true, false);
    object.addChild(g);
  }
  addStationNames(object, variant, origin, angle);
  object.label = `scenery:station:${variant}${options.porch ? ':porch' : ''}`;
  return object;
}
function addStationNames(
  object: Container,
  variant: StationVariant,
  origin: Vec3,
  angle: number,
) {
  if (Math.abs(Math.cos(angle)) < 1e-6) return;
  for (const m of stationModules(variant).filter((m) =>
    ['hall', 'tower'].includes(m.kind),
  )) {
    const side = Math.cos(angle) >= 0 ? 1 : -1;
    const d = STATION_MODULES[m.kind];
    const p = project(
      transform(point(m.x, side * (d.depth / 2 + 0.2), 3.31), origin, angle),
    );
    const name = stationName();
    const yaw = angle + (side < 0 ? Math.PI : 0);
    name.setFromMatrix(
      new Matrix(
        Math.cos(yaw) * 0.0135,
        Math.sin(yaw) * 0.0135,
        0,
        0.0075,
        p.x,
        p.y,
      ),
    );
    object.addChild(name);
  }
}

export function stationName() {
  const name = new Text({
    text: 'FALKENRIED',
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 32,
      fill: 0x313e36,
      letterSpacing: 1.5,
    },
  });
  name.anchor.set(0.5);
  return name;
}
