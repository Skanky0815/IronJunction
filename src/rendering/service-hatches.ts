import { Graphics } from 'pixi.js';
import { waterFillingAnchors } from '../shared/vehicle-service-anchors';
import { vehicleParts } from '../shared/vehicle-parts';
import type { VehiclePartId } from '../shared/vehicle-parts';
import type { Vehicle } from '../shared/types';
export function serviceHatches(v: Vehicle, partId: VehiclePartId = 'body') {
  const g = new Graphics(),
    part = vehicleParts(v.model, v.length).find((p) => p.id === partId);
  if (!part) return g;
  for (const a of waterFillingAnchors(v.model, { x: 0, y: 0, angle: 0 })) {
    if ((a.part ?? 'body') !== partId) continue;
    const x = a.position.x - part.center,
      y = a.position.y - a.position.z * 0.55;
    g.ellipse(x, y, 0.21, 0.12)
      .fill(0x3c4b40)
      .stroke({ color: 0x9b9473, width: 0.025 });
    g.ellipse(x, y - 0.015, 0.15, 0.08).fill(0x788271);
    g.moveTo(x - 0.07, y - 0.02)
      .lineTo(x + 0.07, y - 0.02)
      .stroke({ color: 0xc2b286, width: 0.025 });
  }
  return g;
}
