import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { HEIGHT_SLANT, point, transform } from './modular/assembly';
import { SIGN_BIAS, createLegends } from './lettering/lettering';
import type { LegendText } from './lettering/lettering';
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
    const g = new ModelLayer();
    if (index === 1) paintAssemblyInOrder(g, layer, materials);
    else paintAssemblyParts(g, layer, true, materials, true, false);
    object.addChild(g);
  }
  addStationNames(object, variant, origin, angle);
  object.label = `scenery:station:${variant}${options.porch ? ':porch' : ''}`;
  return object;
}
const STATION_NAME: LegendText = {
  text: 'FALKENRIED',
  font: 'plain',
  fill: 0x313e36,
  letterSpacing: 1.5,
  anchor: [0.5, 0.5],
};
export function addStationNames(
  object: Container,
  variant: StationVariant,
  origin: Vec3,
  angle: number,
  name = STATION_NAME.text,
) {
  const legends = createLegends(object);
  for (const m of stationModules(variant).filter((m) =>
    ['hall', 'tower'].includes(m.kind),
  ))
    for (const side of [-1, 1]) {
      const depth = STATION_MODULES[m.kind].depth,
        local = point(m.x, side * (depth / 2 + 0.2), 3.31);
      legends.add(
        { ...STATION_NAME, text: name },
        {
          anchor: transform(local, origin, angle),
          along: angle + (side < 0 ? Math.PI : 0),
          kx: 0.0135,
          kz: 0.0075 / HEIGHT_SLANT,
          bias: 2 * SIGN_BIAS,
        },
      );
    }
  legends.mount();
}
