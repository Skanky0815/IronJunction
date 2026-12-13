import type { Container } from '../rendering/scene';
import { createTrackBedStudy } from '../rendering/tracks/track-bed-study';
import type { BedKind } from '../rendering/tracks/track-bed-model';
import type { Definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';

export function drawTrackStudy(
  car: Container,
  spec: NonNullable<Definition['object']>,
  angle: number,
  view: LabView,
) {
  const materials = { ...view.coalMaterials, ...view.platformMaterials };
  car.addChild(createTrackBedStudy(spec.variant as BedKind, angle, materials));
}
