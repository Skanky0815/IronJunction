import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly, point, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import type { Quay } from '../shared/types';
import { harbourCraneParts } from './harbour-crane-model';
import {
  CRANE_OFFSET,
  QUAY_LEVEL,
  localQuay,
  quayParts,
  quayWorld,
} from './harbour-quay-model';

function placed(id: string, parts: Part[], angle = 0, lift = 0): PlacedPart[] {
  return placeAssembly({ id, parts }, {}).map((p) => {
    const at = transform(p.position, point(), angle);
    return {
      ...p,
      position: point(at.x, at.y, at.z + lift),
      angle: p.angle + angle,
    };
  });
}

function paint(parts: PlacedPart[], materials: MaterialPalette) {
  const g = new ModelLayer();
  paintAssemblyParts(g, parts, true, materials, true, false);
  return g;
}

export function createHarbourCrane(
  materials: MaterialPalette,
  angle = 0,
  lift = 0,
) {
  const object = new Container({ label: 'scenery:harbour-crane' });
  object.addChild(
    paint(placed('harbour-crane', harbourCraneParts(), angle, lift), materials),
  );
  return object;
}

export function createQuay(
  quay: Quay,
  materials: MaterialPalette,
  open?: import('../levels/terrain').Basin,
) {
  const object = new Container({ label: 'scenery:quay' });
  const body = paint(
    placed('quay', quayParts(localQuay(quay), open), quay.angle),
    materials,
  );
  body.position.set(quay.start.x, quay.start.y);
  object.addChild(body);
  for (const d of quay.cranes) {
    const crane = createHarbourCrane(materials, quay.angle, QUAY_LEVEL),
      at = quayWorld(quay, { x: d, y: -CRANE_OFFSET });
    crane.position.set(at.x, at.y);
    object.addChild(crane);
  }
  return object;
}
